import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({ example: 'ok' })
  status!: string;

  @ApiProperty({ example: 'pulse-fx-api' })
  service!: string;

  @ApiProperty({ example: '2026-06-15T18:51:16.000Z' })
  timestamp!: string;
}

export class IndicatorSummaryDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'USD_BRL_PTAX' })
  code!: string;

  @ApiProperty({ example: 'USD/BRL PTAX' })
  name!: string;

  @ApiProperty({ example: 'BCB' })
  source!: string;

  @ApiProperty({ enum: ['daily', 'monthly'], example: 'daily' })
  frequency!: string;

  @ApiProperty()
  description!: string;

  @ApiProperty()
  justification!: string;

  @ApiProperty({ example: 'https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/swagger-ui3/' })
  externalUrl!: string;

  @ApiPropertyOptional({ example: 5.2, nullable: true })
  lastValue!: number | null;

  @ApiPropertyOptional({ example: '2024-06-15', nullable: true })
  referenceDate!: string | null;

  @ApiPropertyOptional({ example: 1.25, nullable: true })
  variationPercent!: number | null;

  @ApiProperty({ example: 5 })
  comparisonPeriods!: number;

  @ApiProperty({ example: false })
  isFavorite!: boolean;
}

export class ObservationPointDto {
  @ApiProperty({ example: '2024-06-15' })
  referenceDate!: string;

  @ApiProperty({ example: 5.2 })
  value!: number;
}

export class ObservationsResponseDto {
  @ApiProperty({ format: 'uuid' })
  indicatorId!: string;

  @ApiProperty({ enum: ['1y', '5y', 'max'], example: '1y' })
  range!: string;

  @ApiProperty({ type: [ObservationPointDto] })
  observations!: ObservationPointDto[];
}

export class FavoriteItemDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  indicatorId!: string;

  @ApiProperty({ example: 'USD_BRL_PTAX' })
  code!: string;

  @ApiProperty({ example: 'USD/BRL PTAX' })
  name!: string;

  @ApiProperty({ example: '2026-06-15T18:51:16.000Z' })
  createdAt!: string;
}

export class FavoriteActionResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
}

export class SyncResultItemDto {
  @ApiProperty({ example: 'USD_BRL_PTAX' })
  indicatorCode!: string;

  @ApiProperty({ enum: ['success', 'error'] })
  status!: string;

  @ApiProperty({ example: 12 })
  inserted!: number;

  @ApiPropertyOptional({ example: 'FRED_API_KEY is not configured' })
  message?: string;
}

export class SyncStatusResponseDto {
  @ApiPropertyOptional({ example: '2026-06-15T18:51:16.000Z', nullable: true })
  lastSuccessfulSyncAt!: string | null;

  @ApiProperty({ example: 60 })
  ttlMinutes!: number;

  @ApiPropertyOptional({ example: 42, nullable: true })
  ttlRemainingMinutes!: number | null;

  @ApiProperty({ example: true })
  canSync!: boolean;

  @ApiProperty({ example: false })
  isRunning!: boolean;
}

export class SyncResponseDto {
  @ApiProperty({ example: false, required: false })
  skipped?: boolean;

  @ApiPropertyOptional({ enum: ['ttl', 'running'] })
  reason?: 'ttl' | 'running';

  @ApiPropertyOptional({ type: () => SyncStatusResponseDto })
  status?: SyncStatusResponseDto;

  @ApiPropertyOptional({ type: [SyncResultItemDto] })
  results?: SyncResultItemDto[];
}
