import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController & Auth (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(helmet());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  it('/ (GET) should return Hello World and helmet headers', async () => {
    const res = await request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('/tugas (GET) without token should return 401', async () => {
    await request(app.getHttpServer()).get('/tugas').expect(401);
  });

  it('/tugas (GET) with invalid token should return 401', async () => {
    await request(app.getHttpServer())
      .get('/tugas')
      .set('Authorization', 'Bearer token-tidak-valid')
      .expect(401);
  });

  it('/auth/login (POST) should return accessToken and allow /tugas access', async () => {
    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'ridan@aksara.ac.id',
        password: 'rahasia123',
      })
      .expect(200);

    expect(loginRes.body.accessToken).toBeDefined();

    await request(app.getHttpServer())
      .get('/tugas')
      .set('Authorization', `Bearer ${loginRes.body.accessToken}`)
      .expect(200);
  });

  it('/auth/login (POST) should return 429 after exceeding rate limit', async () => {
    for (let i = 0; i < 5; i += 1) {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'ridan@aksara.ac.id',
          password: 'salah-password',
        })
        .expect(401);
    }

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'ridan@aksara.ac.id',
        password: 'salah-password',
      })
      .expect(429);
  });

  afterEach(async () => {
    await app.close();
  });
});
