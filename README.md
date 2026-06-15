# Pulse FX

MVP full stack para acompanhamento de câmbio BRL e indicadores macroeconômicos com dados persistidos, API própria e interface web.

## Visão geral

O Pulse FX integra fontes públicas (BCB e FRED), normaliza observações, persiste em PostgreSQL e expõe uma API REST consumida pelo frontend React. A sincronização é feita por endpoint administrativo protegido por token.

## Stack

- **Frontend:** React + TypeScript + Vite
- **Backend:** Node.js + TypeScript + NestJS
- **Banco:** PostgreSQL + Prisma
- **Monorepo:** pnpm workspaces + Turbo
- **Containerização:** Docker Compose

## Estrutura

```txt
pulse-fx/
  apps/
    api/
    web/
  packages/
    shared/
  docker-compose.yml
```

## Subir com Docker Compose

```bash
cp .env.example .env
# Configure FRED_API_KEY no .env
docker compose up --build
```

Serviços:

- API: http://localhost:3333
- Swagger: http://localhost:3333/docs
- Web: http://localhost:5173
- PostgreSQL: localhost:5432

## Variáveis de ambiente

Veja `.env.example`:

```env
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/pulsefx
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=pulsefx
FRED_API_KEY=your_fred_api_key
JWT_SECRET=dev-jwt-secret-change-in-production
JWT_EXPIRES_IN=8h
SYNC_TTL_MINUTES=60
SYNC_CRON_ENABLED=false
ADMIN_SEED_EMAIL=admin@pulsefx.local
ADMIN_SEED_PASSWORD=admin123
API_PORT=3333
VITE_API_URL=http://localhost:3333
```

## Migrations

```bash
pnpm install
pnpm db:migrate
```

Desenvolvimento (criar migration):

```bash
pnpm --filter @pulse-fx/api run db:migrate:dev
```

## Seed

```bash
pnpm db:seed
```

## Sincronizar dados

Login admin (seed: `admin@pulsefx.local` / `admin123`):

```bash
TOKEN=$(curl -s -X POST http://localhost:3333/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@pulsefx.local","password":"admin123"}' \
  | jq -r .accessToken)

curl -X POST http://localhost:3333/admin/sync \
  -H "Authorization: Bearer $TOKEN"
```

O sync respeita TTL global (`SYNC_TTL_MINUTES`). Use `?force=true` para ignorar. Logs em `sync_logs`.

## Rodar backend localmente

```bash
pnpm install
pnpm --filter @pulse-fx/shared run build
pnpm --filter @pulse-fx/api exec prisma generate
pnpm --filter @pulse-fx/api run db:migrate
pnpm --filter @pulse-fx/api run db:seed
pnpm --filter @pulse-fx/api run start:dev
```

## Rodar frontend localmente

```bash
pnpm --filter @pulse-fx/web run dev
```

## Testes

```bash
pnpm test
```

## Lint e type-check

```bash
pnpm lint
pnpm typecheck
```

## Séries escolhidas

| Código | Nome | Fonte | Motivo |
|--------|------|-------|--------|
| `USD_BRL_PTAX` | USD/BRL PTAX | BCB | Referência diária oficial de câmbio no Brasil |
| `SELIC` | Selic | BCB SGS | Principal taxa de juros da economia brasileira |
| `FEDFUNDS` | Federal Funds Rate | FRED | Benchmark de política monetária dos EUA |
| `US_CPI` | US CPI | FRED | Principal medida de inflação americana |

## URLs de referência

- BCB Dados Abertos: https://dadosabertos.bcb.gov.br/
- BCB PTAX (Olinda): https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/swagger-ui3/
- BCB SGS: https://www3.bcb.gov.br/sgspub/
- FRED: https://fred.stlouisfed.org/
- FRED API: https://fred.stlouisfed.org/docs/api/fred/

## Regra de variação percentual

Implementada em `packages/shared`:

- Ordenar observações persistidas por `referenceDate`
- **Séries diárias:** comparar com **5** observações válidas anteriores
- **Séries mensais:** comparar com **12** observações válidas anteriores
- Fórmula: `((valorAtual - valorBase) / valorBase) * 100`
- Sem histórico suficiente: retorna `null`
- Sem interpolação

A mesma regra é usada no dashboard e no detalhe.

## Fins de semana, feriados e lacunas

Fontes oficiais não publicam dados em todos os dias úteis. O Pulse FX:

- Persiste apenas observações retornadas pelas APIs
- Exibe o último valor válido conhecido
- **Não interpola** lacunas

## Favoritos / Meus indicadores

Favoritos são persistidos no **PostgreSQL** (tabela `favorites`) via API REST — não há cache em `localStorage`.

No MVP, todos os favoritos usam `user_key = 'default'` (sem autenticação de usuário final). Ao adicionar autenticação, basta propagar o identificador do usuário para o backend.

### Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/favorites` | Lista favoritos do usuário padrão |
| POST | `/favorites/:indicatorId` | Adiciona indicador aos favoritos |
| DELETE | `/favorites/:indicatorId` | Remove indicador dos favoritos |

`GET /indicators` e `GET /indicators/:id` incluem `isFavorite: boolean` enriquecido a partir do banco.

### Frontend

O dashboard possui abas **Todos os indicadores** e **Meus indicadores**. O toggle ☆/★ em cada card chama `POST` ou `DELETE` na API e persiste imediatamente.

### Exemplos

```bash
# Adicionar favorito
curl -X POST http://localhost:3333/favorites/<indicator-id>

# Listar favoritos
curl http://localhost:3333/favorites

# Remover favorito
curl -X DELETE http://localhost:3333/favorites/<indicator-id>
```

## Trade-offs

- Sync manual via endpoint admin (simples, evita chamadas descontroladas)
- `user_key` fixo (`default`) para favoritos no MVP
- Providers não persistem diretamente — sync orquestra persistência
- PTAX busca dia a dia na Olinda (simples, porém mais chamadas)

## Limitações conhecidas

- Requer `FRED_API_KEY` válida para séries FRED
- Primeira visualização depende de sync bem-sucedido
- Sem autenticação de usuário final no MVP
- Gráfico simples em SVG (sem biblioteca de charts)

## Aviso

Conteúdo educacional. Não constitui recomendação de investimento.
