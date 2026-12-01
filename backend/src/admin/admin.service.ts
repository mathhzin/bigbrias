import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  private readonly entities = new Set(['users', 'movies', 'reviews', 'watchlists', 'watchlistMovies']);

  constructor(private readonly prisma: PrismaService) {}

  async isAdmin(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { isAdmin: true },
    });
    return Boolean(user?.isAdmin);
  }

  findAll(entity: string) {
    this.assertEntity(entity);
    switch (entity) {
      case 'users': return this.prisma.user.findMany({ select: { id: true, name: true, email: true } });
      case 'movies': return this.prisma.movie.findMany({ include: { owner: { select: { id: true, name: true } } } });
      case 'reviews': return this.prisma.review.findMany({ include: { user: { select: { id: true, name: true, email: true } }, movie: true } });
      case 'watchlists': return this.prisma.watchlist.findMany({ include: { user: { select: { id: true, name: true, email: true } }, movies: { include: { movie: true } } } });
      case 'watchlistMovies': return this.prisma.watchlistMovie.findMany({ include: { watchlist: true, movie: true } });
    }
  }

  async create(entity: string, data: Record<string, unknown>) {
    this.assertEntity(entity);
    switch (entity) {
      case 'users': {
        if (typeof data.password !== 'string' || data.password.length < 6) {
          throw new BadRequestException('A senha deve ter pelo menos 6 caracteres.');
        }
        return this.prisma.user.create({ data: { name: String(data.name), email: String(data.email).toLowerCase(), passwordHash: await bcrypt.hash(data.password, 12), isAdmin: false } });
      }
      case 'movies':
        return this.prisma.movie.create({ data: { title: String(data.title), originalTitle: data.originalTitle ? String(data.originalTitle) : null, synopsis: data.synopsis ? String(data.synopsis) : null, releaseYear: data.releaseYear ? Number(data.releaseYear) : null, posterUrl: data.posterUrl ? String(data.posterUrl) : null, ownerId: data.ownerId ? Number(data.ownerId) : null } });
      case 'reviews':
        return this.prisma.review.create({ data: { rating: Number(data.rating), comment: data.comment ? String(data.comment) : null, userId: Number(data.userId), movieId: Number(data.movieId) } });
      case 'watchlists':
        return this.prisma.watchlist.create({ data: { name: String(data.name), userId: Number(data.userId) } });
      case 'watchlistMovies':
        return this.prisma.watchlistMovie.create({ data: { watchlistId: Number(data.watchlistId), movieId: Number(data.movieId) } });
    }
  }

  async update(entity: string, id: number, data: Record<string, unknown>) {
    this.assertEntity(entity);
    await this.findRecord(entity, id);
    switch (entity) {
      case 'users':
        return this.prisma.user.update({ where: { id }, data: { name: data.name ? String(data.name) : undefined, email: data.email ? String(data.email).toLowerCase() : undefined, isAdmin: data.isAdmin !== undefined ? Boolean(data.isAdmin) : undefined, passwordHash: data.password ? await bcrypt.hash(String(data.password), 12) : undefined } });
      case 'movies':
        return this.prisma.movie.update({ where: { id }, data: { title: data.title ? String(data.title) : undefined, originalTitle: data.originalTitle !== undefined ? (data.originalTitle ? String(data.originalTitle) : null) : undefined, synopsis: data.synopsis !== undefined ? (data.synopsis ? String(data.synopsis) : null) : undefined, releaseYear: data.releaseYear !== undefined ? (data.releaseYear ? Number(data.releaseYear) : null) : undefined, posterUrl: data.posterUrl !== undefined ? (data.posterUrl ? String(data.posterUrl) : null) : undefined, ownerId: data.ownerId !== undefined ? (data.ownerId ? Number(data.ownerId) : null) : undefined } });
      case 'reviews':
        return this.prisma.review.update({ where: { id }, data: { rating: data.rating !== undefined ? Number(data.rating) : undefined, comment: data.comment !== undefined ? (data.comment ? String(data.comment) : null) : undefined } });
      case 'watchlists':
        return this.prisma.watchlist.update({ where: { id }, data: { name: data.name ? String(data.name) : undefined, userId: data.userId ? Number(data.userId) : undefined } });
      case 'watchlistMovies':
        throw new BadRequestException('Entidades intermediárias não possuem um campo id simples.');
    }
  }

  async remove(entity: string, id: number, actorId: number) {
    this.assertEntity(entity);
    if (entity === 'users') {
      const target = await this.prisma.user.findUnique({ where: { id } });
      if (!target) throw new NotFoundException('Registro não encontrado.');
      if (target.isAdmin) {
        if (target.id === actorId) {
          throw new BadRequestException('Você não pode excluir sua própria conta administrativa.');
        }
        const adminCount = await this.prisma.user.count({ where: { isAdmin: true } });
        if (adminCount <= 1) {
          throw new BadRequestException('Não é possível excluir o último administrador.');
        }
      }
    }
    await this.findRecord(entity, id);
    switch (entity) {
      case 'users': return this.prisma.user.delete({ where: { id } });
      case 'movies': return this.prisma.movie.delete({ where: { id } });
      case 'reviews': return this.prisma.review.delete({ where: { id } });
      case 'watchlists': return this.prisma.watchlist.delete({ where: { id } });
      case 'watchlistMovies':
        throw new BadRequestException('Informe os dois identificadores para excluir esta relação.');
    }
  }

  async removeComposite(entity: string, firstId: number, secondId: number) {
    this.assertEntity(entity);
    if (entity === 'watchlistMovies') {
      const where = { watchlistId_movieId: { watchlistId: firstId, movieId: secondId } };
      const record = await this.prisma.watchlistMovie.findUnique({ where });
      if (!record) throw new NotFoundException('Relação não encontrada.');
      return this.prisma.watchlistMovie.delete({ where });
    }
    throw new BadRequestException('Esta entidade não usa identificadores compostos.');
  }

  private assertEntity(entity: string) {
    if (!this.entities.has(entity)) throw new BadRequestException('Entidade inválida.');
  }

  private async findRecord(entity: string, id: number) {
    let record: unknown;
    switch (entity) {
      case 'users': record = await this.prisma.user.findUnique({ where: { id } }); break;
      case 'movies': record = await this.prisma.movie.findUnique({ where: { id } }); break;
      case 'reviews': record = await this.prisma.review.findUnique({ where: { id } }); break;
      case 'watchlists': record = await this.prisma.watchlist.findUnique({ where: { id } }); break;
      case 'watchlistMovies': record = await this.prisma.watchlistMovie.findFirst({ where: { OR: [{ watchlistId: id }, { movieId: id }] } }); break;
    }
    if (!record) throw new NotFoundException('Registro não encontrado.');
  }
}
