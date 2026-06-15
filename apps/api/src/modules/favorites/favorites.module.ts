import { Module } from '@nestjs/common';
import { FavoriteService } from '../../domain/services/favorite.service';
import { DatabaseModule } from '../../infra/database/database.module';
import { FavoritesController } from './favorites.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [FavoritesController],
  providers: [FavoriteService],
})
export class FavoritesModule {}
