import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import bcrypt from 'bcrypt';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/infra/database/prisma.service';

describe('Sync and Auth HTTP', () => {
  let app: INestApplication;

  const syncStateMock = {
    id: 'global',
    lastSuccessfulSyncAt: new Date(),
    isRunning: false,
    runningStartedAt: null,
    updatedAt: new Date(),
  };

  const prismaMock = {
    indicator: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
    },
    observation: {
      findMany: jest.fn().mockResolvedValue([]),
      create: jest.fn(),
    },
    favorite: {
      findMany: jest.fn().mockResolvedValue([]),
      deleteMany: jest.fn(),
      upsert: jest.fn(),
    },
    syncLog: {
      create: jest.fn(),
      update: jest.fn(),
    },
    syncState: {
      upsert: jest.fn().mockResolvedValue(syncStateMock),
      update: jest.fn().mockResolvedValue(syncStateMock),
      updateMany: jest.fn().mockResolvedValue({ count: 0 }),
    },
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
  };

  async function loginAsAdmin(): Promise<string> {
    const passwordHash = await bcrypt.hash('admin123', 10);
    prismaMock.user.findUnique.mockResolvedValue({
      id: 'user-1',
      email: 'admin@pulsefx.local',
      passwordHash,
      role: 'ADMIN',
    });

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@pulsefx.local', password: 'admin123' });

    return response.body.accessToken as string;
  }

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-jwt-secret';
    process.env.SYNC_TTL_MINUTES = '60';

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    prismaMock.syncState.upsert.mockResolvedValue(syncStateMock);
    prismaMock.syncState.updateMany.mockResolvedValue({ count: 0 });
  });

  it('POST /admin/sync rejects missing credentials', async () => {
    const response = await request(app.getHttpServer()).post('/admin/sync');
    expect(response.status).toBe(401);
  });

  it('POST /admin/sync skips when TTL not elapsed', async () => {
    const token = await loginAsAdmin();

    const response = await request(app.getHttpServer())
      .post('/admin/sync')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(201);
    expect(response.body.skipped).toBe(true);
    expect(response.body.reason).toBe('ttl');
  });

  it('GET /admin/sync/status returns policy status', async () => {
    const token = await loginAsAdmin();

    const response = await request(app.getHttpServer())
      .get('/admin/sync/status')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.ttlMinutes).toBe(60);
    expect(response.body.canSync).toBe(false);
  });

  it('POST /auth/login returns JWT for valid admin', async () => {
    const token = await loginAsAdmin();
    expect(token).toBeDefined();
  });

  it('POST /admin/sync accepts Bearer token from admin login', async () => {
    const token = await loginAsAdmin();

    const response = await request(app.getHttpServer())
      .post('/admin/sync')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(201);
    expect(response.body.skipped).toBe(true);
  });

  it('POST /auth/register requires admin authentication', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'new@pulsefx.local', password: 'secret12' });

    expect(response.status).toBe(401);
  });
});
