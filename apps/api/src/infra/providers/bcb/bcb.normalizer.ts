import type { NormalizedObservation } from '@pulse-fx/shared';

export interface BcbPtaxRow {
  cotacaoCompra: number;
  cotacaoVenda: number;
  dataHoraCotacao: string;
}

export interface BcbPtaxResponse {
  value: BcbPtaxRow[];
}

export interface BcbSgsRow {
  data: string;
  valor: string;
}

export function normalizeBcbPtaxRows(rows: BcbPtaxRow[]): NormalizedObservation[] {
  const byDate = new Map<string, NormalizedObservation>();

  for (const row of rows) {
    const datePart = row.dataHoraCotacao.split(' ')[0];
    const [month, day, year] = datePart.split('/').map(Number);
    const referenceDate = new Date(Date.UTC(year, month - 1, day));
    const value = (row.cotacaoCompra + row.cotacaoVenda) / 2;

    if (!Number.isFinite(value)) {
      continue;
    }

    byDate.set(referenceDate.toISOString(), { referenceDate, value });
  }

  return Array.from(byDate.values()).sort(
    (a, b) => a.referenceDate.getTime() - b.referenceDate.getTime(),
  );
}

export function normalizeBcbSgsRows(rows: BcbSgsRow[]): NormalizedObservation[] {
  return rows
    .map((row) => {
      const [day, month, year] = row.data.split('/').map(Number);
      const value = Number(row.valor.replace(',', '.'));

      return {
        referenceDate: new Date(Date.UTC(year, month - 1, day)),
        value,
      };
    })
    .filter((observation) => Number.isFinite(observation.value))
    .sort((a, b) => a.referenceDate.getTime() - b.referenceDate.getTime());
}
