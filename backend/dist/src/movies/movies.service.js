"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MoviesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const INCLUDE_DETAILS = {
    reviews: { include: { user: { select: { id: true, name: true } } } },
};
let MoviesService = class MoviesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll(user) {
        return this.prisma.movie.findMany({
            where: user.isAdmin ? undefined : { ownerId: user.id },
            include: INCLUDE_DETAILS,
            orderBy: { title: 'asc' },
        });
    }
    async discover(query) {
        const apiKey = process.env.TMDB_API_KEY;
        if (!apiKey) {
            throw new common_1.NotFoundException('Integração TMDB não configurada.');
        }
        const isSearch = Boolean(query?.trim());
        const url = isSearch
            ? `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&language=pt-BR&include_adult=false&query=${encodeURIComponent(query.trim())}`
            : `https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}&language=pt-BR&page=1`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new common_1.NotFoundException('Não foi possível consultar a API de filmes.');
        }
        const data = await response.json();
        return (data.results || []).map((movie) => ({
            externalId: movie.id,
            title: movie.title,
            originalTitle: movie.original_title || null,
            synopsis: movie.overview || null,
            releaseYear: movie.release_date ? Number(movie.release_date.slice(0, 4)) : null,
            posterUrl: movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : null,
        }));
    }
    findMine(userId) {
        return this.prisma.movie.findMany({
            where: { ownerId: userId },
            include: INCLUDE_DETAILS,
            orderBy: { updatedAt: 'desc' },
        });
    }
    create(dto, userId) {
        return this.prisma.movie.create({
            data: {
                ...this.movieData(dto),
                ownerId: userId,
            },
            include: INCLUDE_DETAILS,
        });
    }
    async update(id, dto, user) {
        const existing = await this.prisma.movie.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Filme não encontrado.');
        if (!user.isAdmin && existing.ownerId !== user.id) {
            throw new common_1.ForbiddenException('Você só pode editar seus próprios filmes.');
        }
        return this.prisma.movie.update({
            where: { id },
            data: {
                ...this.movieData(dto),
            },
            include: INCLUDE_DETAILS,
        });
    }
    async remove(id, user) {
        const movie = await this.prisma.movie.findUnique({ where: { id } });
        if (!movie)
            throw new common_1.NotFoundException('Filme não encontrado.');
        if (!user.isAdmin && movie.ownerId !== user.id) {
            throw new common_1.ForbiddenException('Você só pode remover seus próprios filmes.');
        }
        await this.prisma.movie.delete({ where: { id } });
    }
    movieData(dto) {
        return {
            title: dto.title.trim(),
            originalTitle: dto.originalTitle?.trim() || null,
            synopsis: dto.synopsis?.trim() || null,
            releaseYear: dto.releaseYear || null,
            posterUrl: dto.posterUrl?.trim() || null,
        };
    }
};
exports.MoviesService = MoviesService;
exports.MoviesService = MoviesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MoviesService);
//# sourceMappingURL=movies.service.js.map