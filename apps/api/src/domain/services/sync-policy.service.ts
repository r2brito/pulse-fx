import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../infra/database/prisma.service';

export interface SyncStatus {
  lastSuccessfulSyncAt: string | null;
  ttlMinutes: number;
  ttlRemainingMinutes: number | null;
  canSync: boolean;
  isRunning: boolean;
}

const GLOBAL_SYNC_STATE_ID = 'global';
const STALE_LOCK_MINUTES = 30;

@Injectable()
export class SyncPolicyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  getTtlMinutes(): number {
    const configured = Number(this.configService.get<string>('SYNC_TTL_MINUTES') ?? 60);
    return Number.isFinite(configured) && configured > 0 ? configured : 60;
  }

  async getStatus(): Promise<SyncStatus> {
    const state = await this.ensureState();
    const ttlMinutes = this.getTtlMinutes();
    const isRunning = await this.resolveRunningState(state);

    let ttlRemainingMinutes: number | null = null;
    let canSync = !isRunning;

    if (state.lastSuccessfulSyncAt) {
      const ttlMs = ttlMinutes * 60 * 1000;
      const elapsedMs = Date.now() - state.lastSuccessfulSyncAt.getTime();
      ttlRemainingMinutes = Math.max(0, Math.ceil((ttlMs - elapsedMs) / 60_000));

      if (elapsedMs < ttlMs) {
        canSync = false;
      }
    }

    return {
      lastSuccessfulSyncAt: state.lastSuccessfulSyncAt?.toISOString() ?? null,
      ttlMinutes,
      ttlRemainingMinutes,
      canSync,
      isRunning,
    };
  }

  async tryBeginSync(force = false): Promise<{ proceed: boolean; reason?: 'ttl' | 'running' }> {
    const state = await this.ensureState();
    const isRunning = await this.resolveRunningState(state);

    if (isRunning) {
      return { proceed: false, reason: 'running' };
    }

    if (!force && state.lastSuccessfulSyncAt) {
      const ttlMs = this.getTtlMinutes() * 60 * 1000;
      const elapsedMs = Date.now() - state.lastSuccessfulSyncAt.getTime();

      if (elapsedMs < ttlMs) {
        return { proceed: false, reason: 'ttl' };
      }
    }

    const updated = await this.prisma.syncState.updateMany({
      where: { id: GLOBAL_SYNC_STATE_ID, isRunning: false },
      data: {
        isRunning: true,
        runningStartedAt: new Date(),
      },
    });

    if (updated.count === 0) {
      return { proceed: false, reason: 'running' };
    }

    return { proceed: true };
  }

  async finishSync(): Promise<void> {
    await this.prisma.syncState.update({
      where: { id: GLOBAL_SYNC_STATE_ID },
      data: {
        isRunning: false,
        runningStartedAt: null,
        lastSuccessfulSyncAt: new Date(),
      },
    });
  }

  async releaseLock(): Promise<void> {
    await this.prisma.syncState.update({
      where: { id: GLOBAL_SYNC_STATE_ID },
      data: {
        isRunning: false,
        runningStartedAt: null,
      },
    });
  }

  private async ensureState() {
    return this.prisma.syncState.upsert({
      where: { id: GLOBAL_SYNC_STATE_ID },
      create: { id: GLOBAL_SYNC_STATE_ID },
      update: {},
    });
  }

  private async resolveRunningState(state: {
    isRunning: boolean;
    runningStartedAt: Date | null;
  }): Promise<boolean> {
    if (!state.isRunning) {
      return false;
    }

    if (!state.runningStartedAt) {
      return true;
    }

    const staleAfterMs = STALE_LOCK_MINUTES * 60 * 1000;
    const isStale = Date.now() - state.runningStartedAt.getTime() > staleAfterMs;

    if (isStale) {
      await this.prisma.syncState.update({
        where: { id: GLOBAL_SYNC_STATE_ID },
        data: {
          isRunning: false,
          runningStartedAt: null,
        },
      });
      return false;
    }

    return true;
  }
}
