import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { AiService } from './ai.service.js';
import { DrafTugasDto } from './dto/draf-tugas.dto.js';

@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('draf-tugas')
  buatDraf(@Body() dto: DrafTugasDto) {
    return this.aiService.buatDraf(dto.deskripsi.trim());
  }
}
