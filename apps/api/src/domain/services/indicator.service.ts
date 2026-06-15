import { Injectable, NotFoundException } from '@nestjs/common';
import {
  calculateVariationPercent,
  getComparisonPeriods,
  type IndicatorFrequency,
} from '@pulse-fx/shared';
import type { Indicator, Observation } from '@prisma/client';
import { DEFAULT_USER_KEY, resolveRangeStart, type HistoryRange } from '../../common/constants';
import { PrismaService } from '../../infra/database/prisma.service';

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

@Injectable()
export class IndicatorService {
  constructor(private readonly prisma: PrismaService) {}

  async listIndicators(userKey = DEFAULT_USER_KEY): Promise<IndicatorSummary[]> {
    const indicators = await this.prisma.indicator.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });

    const favoriteIds = await this.getFavoriteIds(userKey);

    return Promise.all(
      indicators.map((indicator) =>
        this.toSummary(indicator, favoriteIds.has(indicator.id)),
      ),
    );
  }

  async getIndicator(id: string, userKey = DEFAULT_USER_KEY): Promise<IndicatorSummary> {
    const indicator = await this.prisma.indicator.findUnique({ where: { id } });

    if (!indicator) {
      throw new NotFoundException('Indicator not found');
    }

    const favoriteIds = await this.getFavoriteIds(userKey);
    return this.toSummary(indicator, favoriteIds.has(indicator.id));
  }

  async getObservations(id: string, range: HistoryRange = '1y') {
    const indicator = await this.prisma.indicator.findUnique({ where: { id } });

    if (!indicator) {
      throw new NotFoundException('Indicator not found');
    }

    const start = resolveRangeStart(range);

    const observations = await this.prisma.observation.findMany({
      where: {
        indicatorId: id,
        ...(start ? { referenceDate: { gte: start } } : {}),
      },
      orderBy: { referenceDate: 'asc' },
    });

    return {
      indicatorId: id,
      range,
      observations: observations.map((observation) => ({
        referenceDate: observation.referenceDate.toISOString().slice(0, 10),
        value: Number(observation.value),
      })),
    };
  }

  private async toSummary(
    indicator: Indicator,
    isFavorite: boolean,
  ): Promise<IndicatorSummary> {
    const frequency = indicator.frequency as IndicatorFrequency;
    const observations = await this.prisma.observation.findMany({
      where: { indicatorId: indicator.id },
      orderBy: { referenceDate: 'asc' },
    });

    const latest = observations.at(-1);

    return {
      id: indicator.id,
      code: indicator.code,
      name: indicator.name,
      source: indicator.source,
      frequency,
      description: indicator.description,
      justification: indicator.justification,
      externalUrl: indicator.externalUrl,
      lastValue: latest ? Number(latest.value) : null,
      referenceDate: latest
        ? latest.referenceDate.toISOString().slice(0, 10)
        : null,
      variationPercent: calculateVariationPercent(
        observations.map(this.mapObservation),
        frequency,
      ),
      comparisonPeriods: getComparisonPeriods(frequency),
      isFavorite,
    };
  }

  private mapObservation(observation: Observation) {
    return {
      referenceDate: observation.referenceDate,
      value: Number(observation.value),
    };
  }

  private async getFavoriteIds(userKey: string) {
    const favorites = await this.prisma.favorite.findMany({
      where: { userKey },
      select: { indicatorId: true },
    });

    return new Set(favorites.map((favorite) => favorite.indicatorId));
  }
}
