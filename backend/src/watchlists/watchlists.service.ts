import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWatchlistDto } from './dto/create-watchlist.dto';
import { AuthUser } from '../auth/auth.types';

@Injectable()
export class WatchlistsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: number) {
    return this.prisma.watchlist.findMany({
      where: { userId },
      include: { movies: { include: { movie: true } } },
    });
  }

  create(dto: CreateWatchlistDto, userId: number) {
    return this.prisma.watchlist.create({
      data: { name: dto.name.trim(), userId },
    });
  }

  async update(id: number, dto: CreateWatchlistDto, user: AuthUser) {
    await this.assertOwner(id, user);
    return this.prisma.watchlist.update({ where: { id }, data: { name: dto.name.trim() } });
  }

  async remove(id: number, user: AuthUser) {
    await this.assertOwner(id, user);
    await this.prisma.watchlist.delete({ where: { id } });
  }

  async addMovie(id: number, movieId: number, user: AuthUser) {
    await this.assertOwner(id, user);
    return this.prisma.watchlistMovie.create({ data: { watchlistId: id, movieId } });
  }

  async removeMovie(id: number, movieId: number, user: AuthUser) {
    await this.assertOwner(id, user);
    await this.prisma.watchlistMovie.delete({ where: { watchlistId_movieId: { watchlistId: id, movieId } } });
  }

  private async assertOwner(id: number, user: AuthUser) {
    const watchlist = await this.prisma.watchlist.findUnique({ where: { id } });
    if (!watchlist) throw new NotFoundException('Lista não encontrada.');
    if (!user.isAdmin && watchlist.userId !== user.id) throw new ForbiddenException('Você só pode alterar suas listas.');
  }
}