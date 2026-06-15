import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import { SyncService } from '../../domain/services/sync.service';

@Injectable()
export class SyncCronService {
  private readonly logger = new Logger(SyncCronService.name);

  constructor(
    private readonly syncService: SyncService,
    private readonly configService: ConfigService,
  ) {}

  @Cron(process.env.SYNC_CRON_EXPRESSION ?? '0 */6 * * *')
  async handleScheduledSync(): Promise<void> {
    if (this.configService.get<string>('SYNC_CRON_ENABLED') !== 'true') {
      return;
    }

    this.logger.log('Starting scheduled sync');

    try {
      const result = await this.syncService.syncAll({ force: false });

      if (result.skipped) {
        this.logger.log(`Scheduled sync skipped: ${result.reason ?? 'unknown'}`);
        return;
      }

      this.logger.log('Scheduled sync completed');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Scheduled sync failed: ${message}`);
    }
  }
}
