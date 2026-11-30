import { Module } from '@nestjs/common';
import { TugasService } from './tugas.service.js';
import { TugasController } from './tugas.controller.js';
import { PrismaService } from '../prisma.service.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule],
  controllers: [TugasController],
  providers: [TugasService, PrismaService],
})
export class TugasModule {}
