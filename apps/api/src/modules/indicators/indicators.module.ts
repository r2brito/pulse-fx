import { Module } from '@nestjs/common';
import { IndicatorService } from '../../domain/services/indicator.service';
import { DatabaseModule } from '../../infra/database/database.module';
import { IndicatorsController } from './indicators.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [IndicatorsController],
  providers: [IndicatorService],
  exports: [IndicatorService],
})
export class IndicatorsModule {}
