import { Controller, Delete, Get, Param, Post } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import {
  FavoriteActionResponseDto,
  FavoriteItemDto,
} from '../../common/dto/api-responses.dto';
import { FavoriteService } from '../../domain/services/favorite.service';

@ApiTags('Favorites')
@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favoriteService: FavoriteService) {}

  @Get()
  @ApiOperation({ summary: 'Listar favoritos do usuário padrão' })
  @ApiOkResponse({ type: FavoriteItemDto, isArray: true })
  list() {
    return this.favoriteService.listFavorites();
  }

  @Post(':indicatorId')
  @ApiOperation({ summary: 'Adicionar indicador aos favoritos' })
  @ApiParam({ name: 'indicatorId', description: 'UUID do indicador', format: 'uuid' })
  @ApiCreatedResponse({ description: 'Favorito criado ou já existente' })
  @ApiNotFoundResponse({ description: 'Indicador não encontrado' })
  add(@Param('indicatorId') indicatorId: string) {
    return this.favoriteService.addFavorite(indicatorId);
  }

  @Delete(':indicatorId')
  @ApiOperation({ summary: 'Remover indicador dos favoritos' })
  @ApiParam({ name: 'indicatorId', description: 'UUID do indicador', format: 'uuid' })
  @ApiOkResponse({ type: FavoriteActionResponseDto })
  remove(@Param('indicatorId') indicatorId: string) {
    return this.favoriteService.removeFavorite(indicatorId);
  }
}
