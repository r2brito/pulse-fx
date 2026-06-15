import type { NormalizedObservation } from '@pulse-fx/shared';

export interface FredObservationRow {
  date: string;
  value: string;
}

export interface FredObservationsResponse {
  observations: FredObservationRow[];
}

export function normalizeFredObservations(
  rows: FredObservationRow[],
): NormalizedObservation[] {
  return rows
    .map((row) => ({
      referenceDate: new Date(`${row.date}T00:00:00.000Z`),
      value: Number(row.value),
    }))
    .filter((observation) => Number.isFinite(observation.value))
    .sort((a, b) => a.referenceDate.getTime() - b.referenceDate.getTime());
}
