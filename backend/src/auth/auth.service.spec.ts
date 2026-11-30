import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcrypt';
import { vi } from 'vitest';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../prisma.service.js';

describe('AuthService', () => {
  let service: AuthService;
  let prismaMock: {
    user: {
      findUnique: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
    };
  };
  let jwtMock: {
    signAsync: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    prismaMock = {
      user: {
        findUnique: vi.fn(),
        create: vi.fn(),
      },
    };
    jwtMock = {
      signAsync: vi.fn().mockResolvedValue('signed.jwt.token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: JwtService, useValue: jwtMock },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should hash password with bcrypt on register', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockImplementation(async ({ data }: { data: { nama: string; email: string; password: string } }) => ({
      id: 1,
      nama: data.nama,
      email: data.email,
      createdAt: new Date(),
    }));

    const result = await service.register({
      nama: 'Test User',
      email: 'test@aksara.ac.id',
      password: 'password123',
    });

    expect(result.message).toBe('Registrasi berhasil');
    const createCall = prismaMock.user.create.mock.calls[0][0];
    expect(createCall.data.password).not.toBe('password123');
    expect(await bcrypt.compare('password123', createCall.data.password)).toBe(true);
  });

  it('should throw ConflictException for duplicate email', async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: 1, email: 'test@aksara.ac.id' });

    await expect(
      service.register({
        nama: 'Test User',
        email: 'test@aksara.ac.id',
        password: 'password123',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('should return accessToken on valid login', async () => {
    const hashed = await bcrypt.hash('password123', 10);
    prismaMock.user.findUnique.mockResolvedValue({
      id: 1,
      nama: 'Test User',
      email: 'test@aksara.ac.id',
      password: hashed,
    });

    const result = await service.login({
      email: 'test@aksara.ac.id',
      password: 'password123',
    });

    expect(result.accessToken).toBe('signed.jwt.token');
    expect(result.user.email).toBe('test@aksara.ac.id');
  });

  it('should throw UnauthorizedException on invalid password', async () => {
    const hashed = await bcrypt.hash('password123', 10);
    prismaMock.user.findUnique.mockResolvedValue({
      id: 1,
      nama: 'Test User',
      email: 'test@aksara.ac.id',
      password: hashed,
    });

    await expect(
      service.login({
        email: 'test@aksara.ac.id',
        password: 'wrong-password',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
