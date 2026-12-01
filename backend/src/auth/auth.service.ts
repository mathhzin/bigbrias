import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from './auth.types';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const PUBLIC_USER = { id: true, name: true, email: true, isAdmin: true } as const;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('Este e-mail já está cadastrado.');
    }

    try {
      const user = await this.prisma.user.create({
        data: {
          name: dto.name.trim(),
          email,
          passwordHash: await bcrypt.hash(dto.password, 12),
        },
        select: PUBLIC_USER,
      });
      return {
        token: await this.jwt.signAsync({ id: user.id, email, isAdmin: user.isAdmin }),
        user,
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Este e-mail já está cadastrado.');
      }
      throw error;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.trim().toLowerCase() },
    });
    const validPassword =
      user && (await bcrypt.compare(dto.password, user.passwordHash));

    if (!validPassword) {
      throw new UnauthorizedException('E-mail ou senha incorretos.');
    }

    const publicUser = { id: user.id, name: user.name, email: user.email, isAdmin: user.isAdmin };
    const token = await this.jwt.signAsync({
      id: publicUser.id,
      email: publicUser.email,
      isAdmin: publicUser.isAdmin,
    });
    return { token, user: publicUser };
  }

  async me(user: AuthUser) {
    const currentUser = await this.prisma.user.findUnique({
      where: { id: user.id },
      select: PUBLIC_USER,
    });
    if (!currentUser) {
      throw new UnauthorizedException('Usuário não encontrado.');
    }
    return { user: currentUser };
  }
}