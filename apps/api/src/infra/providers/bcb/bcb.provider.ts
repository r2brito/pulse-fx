import { Injectable, Logger } from '@nestjs/common';
import type { NormalizedObservation } from '@pulse-fx/shared';
import {
  normalizeBcbPtaxRows,
  normalizeBcbSgsRows,
  type BcbPtaxResponse,
  type BcbSgsRow,
} from './bcb.normalizer';

@Injectable()
export class BcbProvider {
  private readonly logger = new Logger(BcbProvider.name);

  async fetchPtaxObservations(daysBack = 30): Promise<NormalizedObservation[]> {
    const rows = await this.fetchPtaxRows(daysBack);
    return normalizeBcbPtaxRows(rows);
  }

  async fetchSgsObservations(seriesId: string, daysBack = 400): Promise<NormalizedObservation[]> {
    const end = new Date();
    const start = new Date();
    start.setUTCDate(end.getUTCDate() - daysBack);

    const url = new URL(
      `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${seriesId}/dados`,
    );
    url.searchParams.set('formato', 'json');
    url.searchParams.set('dataInicial', this.formatBrazilianDate(start));
    url.searchParams.set('dataFinal', this.formatBrazilianDate(end));

    const response = await fetch(url);

    if (!response.ok) {
      const message = `BCB SGS request failed with status ${response.status}`;
      this.logger.error(message);
      throw new Error(message);
    }

    const data = (await response.json()) as BcbSgsRow[];
    return normalizeBcbSgsRows(data);
  }

  private async fetchPtaxRows(daysBack: number) {
    const end = new Date();
    const rows = [];

    for (let offset = 0; offset < daysBack; offset += 1) {
      const current = new Date(end);
      current.setUTCDate(end.getUTCDate() - offset);
      const month = String(current.getUTCMonth() + 1).padStart(2, '0');
      const day = String(current.getUTCDate()).padStart(2, '0');
      const year = current.getUTCFullYear();
      const dateParam = `'${month}-${day}-${year}'`;

      const url = `https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarDia(dataCotacao=@dataCotacao)?@dataCotacao=${dateParam}&$format=json`;

      try {
        const response = await fetch(url);
        if (!response.ok) {
          continue;
        }

        const payload = (await response.json()) as BcbPtaxResponse;
        if (payload.value?.length) {
          rows.push(...payload.value);
        }
      } catch (error) {
        this.logger.warn(`Failed PTAX fetch for ${dateParam}: ${String(error)}`);
      }
    }

    if (!rows.length) {
      throw new Error('BCB PTAX returned no observations for requested window');
    }

    return rows;
  }

  private formatBrazilianDate(date: Date): string {
    const day = String(date.getUTCDate()).padStart(2, '0');
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const year = date.getUTCFullYear();
    return `${day}/${month}/${year}`;
  }
}
