import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NormalizedObservation } from '@pulse-fx/shared';
import {
  normalizeFredObservations,
  type FredObservationsResponse,
} from './fred.normalizer';

@Injectable()
export class FredProvider {
  private readonly logger = new Logger(FredProvider.name);

  constructor(private readonly configService: ConfigService) {}

  async fetchSeriesObservations(
    seriesId: string,
    yearsBack = 2,
  ): Promise<NormalizedObservation[]> {
    const apiKey = this.configService.get<string>('FRED_API_KEY');

    if (!apiKey) {
      throw new Error('FRED_API_KEY is not configured');
    }

    const end = new Date();
    const start = new Date();
    start.setUTCFullYear(end.getUTCFullYear() - yearsBack);

    const url = new URL('https://api.stlouisfed.org/fred/series/observations');
    url.searchParams.set('series_id', seriesId);
    url.searchParams.set('api_key', apiKey);
    url.searchParams.set('file_type', 'json');
    url.searchParams.set('observation_start', start.toISOString().slice(0, 10));
    url.searchParams.set('observation_end', end.toISOString().slice(0, 10));

    const response = await fetch(url);

    if (!response.ok) {
      const message = `FRED request failed with status ${response.status}`;
      this.logger.error(message);
      throw new Error(message);
    }

    const payload = (await response.json()) as FredObservationsResponse;
    return normalizeFredObservations(payload.observations ?? []);
  }
}
