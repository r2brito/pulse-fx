import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SyncPolicyService } from '../../domain/services/sync-policy.service';
import { SyncService } from '../../domain/services/sync.service';
import { DatabaseModule } from '../../infra/database/database.module';
import { BcbModule } from '../../infra/providers/bcb/bcb.module';
import { FredModule } from '../../infra/providers/fred/fred.module';
import { SyncCronService } from './sync-cron.service';
import { SyncController } from './sync.controller';

@Module({
  imports: [DatabaseModule, BcbModule, FredModule, AuthModule],
  controllers: [SyncController],
  providers: [SyncService, SyncPolicyService, SyncCronService],
})
export class SyncModule {}
