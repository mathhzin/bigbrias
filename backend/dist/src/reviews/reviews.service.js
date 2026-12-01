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
exports.ReviewsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let ReviewsService = class ReviewsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    findMine(userId) {
        return this.prisma.review.findMany({
            where: { userId },
            include: { movie: true },
            orderBy: { updatedAt: 'desc' },
        });
    }
    async createOrUpdate(dto, user) {
        const movie = await this.prisma.movie.findUnique({ where: { id: dto.movieId } });
        if (!movie)
            throw new common_1.NotFoundException('Filme não encontrado.');
        if (!user.isAdmin && movie.ownerId !== user.id) {
            throw new common_1.ForbiddenException('Você só pode avaliar filmes que adicionou como assistidos.');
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
        }
        catch (error) {
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                ['P2003', 'P2025'].includes(error.code)) {
                throw new common_1.NotFoundException('Filme não encontrado.');
            }
            throw error;
        }
    }
    async update(id, dto, user) {
        const existing = await this.prisma.review.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Avaliação não encontrada.');
        if (!user.isAdmin && existing.userId !== user.id) {
            throw new common_1.ForbiddenException('Você só pode editar suas avaliações.');
        }
        return this.prisma.review.update({
            where: { id },
            data: { rating: dto.rating, comment: this.comment(dto.comment) },
            include: { movie: true },
        });
    }
    async remove(id, user) {
        const existing = await this.prisma.review.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Avaliação não encontrada.');
        if (!user.isAdmin && existing.userId !== user.id) {
            throw new common_1.ForbiddenException('Você só pode remover suas avaliações.');
        }
        await this.prisma.review.delete({ where: { id } });
    }
    comment(value) {
        return value?.trim() || null;
    }
};
exports.ReviewsService = ReviewsService;
exports.ReviewsService = ReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReviewsService);
//# sourceMappingURL=reviews.service.js.map