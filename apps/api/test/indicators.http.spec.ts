import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/infra/database/prisma.service';

describe('Indicators HTTP', () => {
  let app: INestApplication;

  const prismaMock = {
    indicator: {
      findMany: jest.fn().mockResolvedValue([
        {
          id: 'ind-1',
          code: 'USD_BRL_PTAX',
          name: 'USD/BRL PTAX',
          source: 'BCB',
          frequency: 'daily',
          description: 'desc',
          justification: 'just',
          externalUrl: 'https://example.com',
          isActive: true,
        },
      ]),
      findUnique: jest.fn(),
    },
    observation: {
      findMany: jest.fn().mockResolvedValue([
        {
          referenceDate: new Date('2024-06-10'),
          value: 5.1,
        },
        {
          referenceDate: new Date('2024-06-11'),
          value: 5.2,
        },
      ]),
    },
    favorite: {
      findMany: jest.fn().mockResolvedValue([]),
      deleteMany: jest.fn().mockResolvedValue({ count: 1 }),
      upsert: jest.fn().mockResolvedValue({ id: 'fav-1' }),
    },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health returns ok', async () => {
    const response = await request(app.getHttpServer()).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('GET /indicators returns indicator list', async () => {
    const response = await request(app.getHttpServer()).get('/indicators');
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].code).toBe('USD_BRL_PTAX');
  });

  it('POST /favorites/:id returns favorite record', async () => {
    prismaMock.indicator.findUnique = jest.fn().mockResolvedValue({
      id: 'ind-1',
      code: 'USD_BRL_PTAX',
    });

    const response = await request(app.getHttpServer()).post('/favorites/ind-1');
    expect(response.status).toBe(201);
    expect(response.body.id).toBe('fav-1');
  });

  it('GET /favorites returns favorite list', async () => {
    prismaMock.favorite.findMany = jest.fn().mockResolvedValue([
      {
        id: 'fav-1',
        indicatorId: 'ind-1',
        createdAt: new Date('2024-06-15'),
        indicator: {
          code: 'USD_BRL_PTAX',
          name: 'USD/BRL PTAX',
        },
      },
    ]);

    const response = await request(app.getHttpServer()).get('/favorites');
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].code).toBe('USD_BRL_PTAX');
  });

  it('DELETE /favorites/:id returns success', async () => {
    const response = await request(app.getHttpServer()).delete('/favorites/ind-1');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
});
