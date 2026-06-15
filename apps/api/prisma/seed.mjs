import path from 'node:path';
import { config as loadEnv } from 'dotenv';
import bcrypt from 'bcrypt';
import { PrismaClient, UserRole } from '@prisma/client';

loadEnv({ path: path.resolve(process.cwd(), '../../.env') });
loadEnv({ path: path.resolve(process.cwd(), '../.env') });

const prisma = new PrismaClient();

const indicators = [
  {
    code: 'USD_BRL_PTAX',
    name: 'USD/BRL PTAX',
    source: 'BCB',
    frequency: 'daily',
    description:
      'Taxa de câmbio oficial USD/BRL (PTAX) divulgada pelo Banco Central do Brasil.',
    justification:
      'Referência diária mais usada no Brasil para conversão USD/BRL em operações e relatórios.',
    externalSeriesId: 'PTAX',
    externalUrl:
      'https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/swagger-ui3/',
  },
  {
    code: 'SELIC',
    name: 'Selic',
    source: 'BCB_SGS',
    frequency: 'daily',
    description:
      'Taxa Selic diária anualizada, série temporal do Sistema Gerenciador de Séries Temporais (SGS).',
    justification:
      'Principal taxa de juros da economia brasileira; impacta custo de capital e expectativas macro.',
    externalSeriesId: '11',
    externalUrl: 'https://www3.bcb.gov.br/sgspub/',
  },
  {
    code: 'FEDFUNDS',
    name: 'Federal Funds Rate',
    source: 'FRED',
    frequency: 'monthly',
    description:
      'Taxa efetiva dos Fed Funds nos Estados Unidos, agregada pelo FRED.',
    justification:
      'Benchmark de política monetária americana; influencia fluxo global de capital e o câmbio.',
    externalSeriesId: 'FEDFUNDS',
    externalUrl: 'https://fred.stlouisfed.org/series/FEDFUNDS',
  },
  {
    code: 'US_CPI',
    name: 'US CPI',
    source: 'FRED',
    frequency: 'monthly',
    description:
      'Índice de preços ao consumidor dos EUA (CPI-U, All Urban Consumers), não sazonalizado.',
    justification:
      'Principal medida de inflação americana; afeta expectativas de juros e apetite por risco.',
    externalSeriesId: 'CPIAUCSL',
    externalUrl: 'https://fred.stlouisfed.org/series/CPIAUCSL',
  },
];

async function main() {
  for (const indicator of indicators) {
    await prisma.indicator.upsert({
      where: { code: indicator.code },
      update: indicator,
      create: indicator,
    });
  }

  await prisma.syncState.upsert({
    where: { id: 'global' },
    create: { id: 'global' },
    update: {},
  });

  const adminEmail = process.env.ADMIN_SEED_EMAIL ?? 'admin@pulsefx.local';
  const adminPassword = process.env.ADMIN_SEED_PASSWORD ?? 'admin123';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      passwordHash,
      role: UserRole.ADMIN,
    },
    create: {
      email: adminEmail,
      passwordHash,
      role: UserRole.ADMIN,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
