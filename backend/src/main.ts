import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Request, Response, NextFunction } from 'express';
import type { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const allowedOrigins = (process.env.FRONTEND_ORIGIN
    || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173'))
    .split(',').map((origin) => origin.trim()).filter(Boolean);
  if (allowedOrigins.length === 0) throw new Error('FRONTEND_ORIGIN wajib diatur di production');
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.use(helmet({
    contentSecurityPolicy: {
      directives: { 'connect-src': ["'self'", 'https://api-aksara.m1sec.my.id', 'https://dummyjson.com'] },
    },
  }));
  const publicDirectory = join(process.cwd(), 'public');
  if (existsSync(join(publicDirectory, 'index.html'))) {
    app.useStaticAssets(publicDirectory);
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method === 'GET' && req.accepts('html')
        && !/^\/(auth|tugas|ai)(\/|$)/.test(req.path)) {
        res.sendFile(join(publicDirectory, 'index.html'));
      } else {
        next();
      }
    });
  }
  app.enableCors({
    origin: allowedOrigins,
    allowedHeaders: ['Content-Type', 'Authorization'],
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  await app.listen(Number(process.env.PORT || 3000), '0.0.0.0');
}
await bootstrap();
