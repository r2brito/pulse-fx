import { Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AdminAuthGuard } from '../../common/guards/admin-auth.guard';
import { SyncResponseDto, SyncStatusResponseDto } from '../../common/dto/api-responses.dto';
import { SyncService } from '../../domain/services/sync.service';

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(AdminAuthGuard)
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Get('sync/status')
  @ApiOperation({ summary: 'Status da política global de sincronização' })
  @ApiOkResponse({ type: SyncStatusResponseDto })
  @ApiUnauthorizedResponse({ description: 'Autenticação admin necessária' })
  status() {
    return this.syncService.getStatus();
  }

  @Post('sync')
  @ApiOperation({
    summary: 'Sincronizar dados externos',
    description:
      'Respeita TTL global salvo quando force=true. Requer JWT de admin.',
  })
  @ApiQuery({
    name: 'force',
    required: false,
    type: Boolean,
    description: 'Ignora TTL e executa sync imediatamente',
  })
  @ApiOkResponse({ type: SyncResponseDto })
  @ApiUnauthorizedResponse({ description: 'Autenticação admin necessária' })
  sync(@Query('force') force?: string) {
    const shouldForce = force === 'true' || force === '1';
    return this.syncService.syncAll({ force: shouldForce });
  }
}
