import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto, UpdateReviewDto } from './dto/review.dto';
import { AuthUser } from '../auth/auth.types';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  findMine(userId: number) {
    return this.prisma.review.findMany({
      where: { userId },
      include: { movie: true },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async createOrUpdate(dto: CreateReviewDto, user: AuthUser) {
    const movie = await this.prisma.movie.findUnique({ where: { id: dto.movieId } });
    if (!movie) throw new NotFoundException('Filme não encontrado.');
    if (!user.isAdmin && movie.ownerId !== user.id) {
      throw new ForbiddenException('Você só pode avaliar filmes que adicionou como assistidos.');
    }
    try {
      return await this.prisma.review.upsert({
        where: { userId_movieId: { userId: user.id, movieId: dto.movieId } },
        create: {
          movieId: dto.movieId,
          rating: dto.rating,
          comment: this.comment(dto.comment),
          userId: user.id,
        },
        update: {
          rating: dto.rating,
          comment: this.comment(dto.comment),
        },
        include: { movie: true },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        ['P2003', 'P2025'].includes(error.code)
      ) {
        throw new NotFoundException('Filme não encontrado.');
      }
      throw error;
    }
  }

  async update(id: number, dto: UpdateReviewDto, user: AuthUser) {
    const existing = await this.prisma.review.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Avaliação não encontrada.');
    if (!user.isAdmin && existing.userId !== user.id) {
      throw new ForbiddenException('Você só pode editar suas avaliações.');
    }

    return this.prisma.review.update({
      where: { id },
      data: { rating: dto.rating, comment: this.comment(dto.comment) },
      include: { movie: true },
    });
  }

  async remove(id: number, user: AuthUser) {
    const existing = await this.prisma.review.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Avaliação não encontrada.');
    if (!user.isAdmin && existing.userId !== user.id) {
      throw new ForbiddenException('Você só pode remover suas avaliações.');
    }
    await this.prisma.review.delete({ where: { id } });
  }

  private comment(value?: string | null) {
    return value?.trim() || null;
  }
}