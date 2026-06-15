import { Injectable, NotFoundException } from '@nestjs/common';
import { DEFAULT_USER_KEY } from '../../common/constants';
import { PrismaService } from '../../infra/database/prisma.service';

@Injectable()
export class FavoriteService {
  constructor(private readonly prisma: PrismaService) {}

  async listFavorites(userKey = DEFAULT_USER_KEY) {
    const favorites = await this.prisma.favorite.findMany({
      where: { userKey },
      include: { indicator: true },
      orderBy: { createdAt: 'desc' },
    });

    return favorites.map((favorite) => ({
      id: favorite.id,
      indicatorId: favorite.indicatorId,
      code: favorite.indicator.code,
      name: favorite.indicator.name,
      createdAt: favorite.createdAt.toISOString(),
    }));
  }

  async addFavorite(indicatorId: string, userKey = DEFAULT_USER_KEY) {
    const indicator = await this.prisma.indicator.findUnique({
      where: { id: indicatorId },
    });

    if (!indicator) {
      throw new NotFoundException('Indicator not found');
    }

    return this.prisma.favorite.upsert({
      where: {
        indicatorId_userKey: {
          indicatorId,
          userKey,
        },
      },
      update: {},
      create: {
        indicatorId,
        userKey,
      },
    });
  }

  async removeFavorite(indicatorId: string, userKey = DEFAULT_USER_KEY) {
    await this.prisma.favorite.deleteMany({
      where: {
        indicatorId,
        userKey,
      },
    });

    return { success: true };
  }
}
