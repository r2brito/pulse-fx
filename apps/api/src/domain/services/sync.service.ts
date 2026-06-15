import { Injectable, Logger } from '@nestjs/common';
import type { NormalizedObservation } from '@pulse-fx/shared';
import type { Indicator as IndicatorModel } from '@prisma/client';
import { BcbProvider } from '../../infra/providers/bcb/bcb.provider';
import { FredProvider } from '../../infra/providers/fred/fred.provider';
import { PrismaService } from '../../infra/database/prisma.service';
import { SyncPolicyService, type SyncStatus } from './sync-policy.service';

export interface SyncResultItem {
  indicatorCode: string;
  status: 'success' | 'error';
  inserted: number;
  message?: string;
}

export interface SyncAllResult {
  skipped: boolean;
  reason?: 'ttl' | 'running';
  status?: SyncStatus;
  results?: SyncResultItem[];
}

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly bcbProvider: BcbProvider,
    private readonly fredProvider: FredProvider,
    private readonly syncPolicyService: SyncPolicyService,
  ) {}

  getStatus(): Promise<SyncStatus> {
    return this.syncPolicyService.getStatus();
  }

  async syncAll(options?: { force?: boolean }): Promise<SyncAllResult> {
    const begin = await this.syncPolicyService.tryBeginSync(options?.force ?? false);

    if (!begin.proceed) {
      const status = await this.syncPolicyService.getStatus();
      return {
        skipped: true,
        reason: begin.reason,
        status,
      };
    }

    try {
      const indicators = await this.prisma.indicator.findMany({
        where: { isActive: true },
      });

      const results: SyncResultItem[] = [];

      for (const indicator of indicators) {
        results.push(await this.syncIndicator(indicator));
      }

      await this.syncPolicyService.finishSync();

      return {
        skipped: false,
        results,
      };
    } catch (error) {
      await this.syncPolicyService.releaseLock();
      throw error;
    }
  }

  private async syncIndicator(indicator: IndicatorModel): Promise<SyncResultItem> {
    const startedAt = new Date();

    const log = await this.prisma.syncLog.create({
      data: {
        indicatorId: indicator.id,
        source: indicator.source,
        status: 'running',
        startedAt,
      },
    });

    try {
      const observations = await this.fetchObservations(indicator);
      const inserted = await this.persistObservations(indicator.id, observations);

      await this.prisma.syncLog.update({
        where: { id: log.id },
        data: {
          status: 'success',
          message: `Inserted ${inserted} new observations`,
          finishedAt: new Date(),
        },
      });

      return {
        indicatorCode: indicator.code,
        status: 'success',
        inserted,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown sync error';
      this.logger.error(`Sync failed for ${indicator.code}: ${message}`);

      await this.prisma.syncLog.update({
        where: { id: log.id },
        data: {
          status: 'error',
          message,
          finishedAt: new Date(),
        },
      });

      return {
        indicatorCode: indicator.code,
        status: 'error',
        inserted: 0,
        message,
      };
    }
  }

  private async fetchObservations(indicator: IndicatorModel): Promise<NormalizedObservation[]> {
    switch (indicator.source) {
      case 'BCB':
        return this.bcbProvider.fetchPtaxObservations(60);
      case 'BCB_SGS':
        return this.bcbProvider.fetchSgsObservations(indicator.externalSeriesId, 400);
      case 'FRED':
        return this.fredProvider.fetchSeriesObservations(indicator.externalSeriesId, 3);
      default:
        throw new Error(`Unsupported source: ${indicator.source}`);
    }
  }

  private async persistObservations(
    indicatorId: string,
    observations: NormalizedObservation[],
  ): Promise<number> {
    let inserted = 0;

    for (const observation of observations) {
      try {
        await this.prisma.observation.create({
          data: {
            indicatorId,
            referenceDate: observation.referenceDate,
            value: observation.value,
          },
        });
        inserted += 1;
      } catch (error) {
        const isDuplicate =
          error instanceof Error &&
          'code' in error &&
          (error as { code?: string }).code === 'P2002';

        if (!isDuplicate) {
          throw error;
        }
      }
    }

    return inserted;
  }
}
