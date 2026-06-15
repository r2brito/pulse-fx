import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import type { HistoryRange } from '../../common/constants';
import {
  IndicatorSummaryDto,
  ObservationsResponseDto,
} from '../../common/dto/api-responses.dto';
import { IndicatorService } from '../../domain/services/indicator.service';

@ApiTags('Indicators')
@Controller('indicators')
export class IndicatorsController {
  constructor(private readonly indicatorService: IndicatorService) {}

  @Get()
  @ApiOperation({ summary: 'Listar indicadores ativos com último valor e variação' })
  @ApiOkResponse({ type: IndicatorSummaryDto, isArray: true })
  list() {
    return this.indicatorService.listIndicators();
  }

  @Get(':id/observations')
  @ApiOperation({ summary: 'Obter série histórica de um indicador' })
  @ApiParam({ name: 'id', description: 'UUID do indicador', format: 'uuid' })
  @ApiQuery({
    name: 'range',
    required: false,
    enum: ['1y', '5y', 'max'],
    description: 'Janela de histórico',
    example: '1y',
  })
  @ApiOkResponse({ type: ObservationsResponseDto })
  @ApiNotFoundResponse({ description: 'Indicador não encontrado' })
  getObservations(
    @Param('id') id: string,
    @Query('range') range: HistoryRange = '1y',
  ) {
    return this.indicatorService.getObservations(id, range);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter detalhes de um indicador' })
  @ApiParam({ name: 'id', description: 'UUID do indicador', format: 'uuid' })
  @ApiOkResponse({ type: IndicatorSummaryDto })
  @ApiNotFoundResponse({ description: 'Indicador não encontrado' })
  getById(@Param('id') id: string) {
    return this.indicatorService.getIndicator(id);
  }
}
