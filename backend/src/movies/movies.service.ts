import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMovieDto, MovieDto, UpdateMovieDto } from './dto/movie.dto';
import { AuthUser } from '../auth/auth.types';

const INCLUDE_DETAILS = {
  reviews: { include: { user: { select: { id: true, name: true } } } },
} as const;

@Injectable()
export class MoviesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(user: AuthUser) {
    return this.prisma.movie.findMany({
      where: user.isAdmin ? undefined : { ownerId: user.id },
      include: INCLUDE_DETAILS,
      orderBy: { title: 'asc' },
    });
  }

  async discover(query?: string) {
    const apiKey = process.env.TMDB_API_KEY;
    if (!apiKey) {
      throw new NotFoundException('Integração TMDB não configurada.');
    }

    const isSearch = Boolean(query?.trim());
    const url = isSearch
      ? `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&language=pt-BR&include_adult=false&query=${encodeURIComponent(query!.trim())}`
      : `https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}&language=pt-BR&page=1`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new NotFoundException('Não foi possível consultar a API de filmes.');
    }
    const data = await response.json() as {
      results?: Array<{
        id: number;
        title: string;
        original_title?: string;
        overview?: string;
        release_date?: string;
        poster_path?: string;
      }>;
    };

    return (data.results || []).map((movie) => ({
      externalId: movie.id,
      title: movie.title,
      originalTitle: movie.original_title || null,
      synopsis: movie.overview || null,
      releaseYear: movie.release_date ? Number(movie.release_date.slice(0, 4)) : null,
      posterUrl: movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : null,
    }));
  }

  findMine(userId: number) {
    return this.prisma.movie.findMany({
      where: { ownerId: userId },
      include: INCLUDE_DETAILS,
      orderBy: { updatedAt: 'desc' },
    });
  }

  create(dto: CreateMovieDto, userId: number) {
    return this.prisma.movie.create({
      data: {
        ...this.movieData(dto),
        ownerId: userId,
      },
      include: INCLUDE_DETAILS,
    });
  }

  async update(id: number, dto: UpdateMovieDto, user: AuthUser) {
    const existing = await this.prisma.movie.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Filme não encontrado.');
    if (!user.isAdmin && existing.ownerId !== user.id) {
      throw new ForbiddenException('Você só pode editar seus próprios filmes.');
    }

    return this.prisma.movie.update({
      where: { id },
      data: {
        ...this.movieData(dto),
      },
      include: INCLUDE_DETAILS,
    });
  }

  async remove(id: number, user: AuthUser) {
    const movie = await this.prisma.movie.findUnique({ where: { id } });
    if (!movie) throw new NotFoundException('Filme não encontrado.');
    if (!user.isAdmin && movie.ownerId !== user.id) {
      throw new ForbiddenException('Você só pode remover seus próprios filmes.');
    }
    await this.prisma.movie.delete({ where: { id } });
  }

  private movieData(dto: MovieDto) {
    return {
      title: dto.title.trim(),
      originalTitle: dto.originalTitle?.trim() || null,
      synopsis: dto.synopsis?.trim() || null,
      releaseYear: dto.releaseYear || null,
      posterUrl: dto.posterUrl?.trim() || null,
    };
  }

}