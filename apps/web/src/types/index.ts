import type { IndicatorFrequency } from '@pulse-fx/shared';

export interface IndicatorSummary {
  id: string;
  code: string;
  name: string;
  source: string;
  frequency: IndicatorFrequency;
  description: string;
  justification: string;
  externalUrl: string;
  lastValue: number | null;
  referenceDate: string | null;
  variationPercent: number | null;
  comparisonPeriods: number;
  isFavorite: boolean;
}

export interface ObservationPoint {
  referenceDate: string;
  value: number;
}

export interface ObservationsResponse {
  indicatorId: string;
  range: string;
  observations: ObservationPoint[];
}

export interface FavoriteItem {
  id: string;
  indicatorId: string;
  code: string;
  name: string;
  createdAt: string;
}
