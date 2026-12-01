"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const bcrypt = __importStar(require("bcryptjs"));
const prisma_service_1 = require("../prisma/prisma.service");
let AdminService = class AdminService {
    constructor(prisma) {
        this.prisma = prisma;
        this.entities = new Set(['users', 'movies', 'reviews', 'watchlists', 'watchlistMovies']);
    }
    async isAdmin(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { isAdmin: true },
        });
        return Boolean(user?.isAdmin);
    }
    findAll(entity) {
        this.assertEntity(entity);
        switch (entity) {
            case 'users': return this.prisma.user.findMany({ select: { id: true, name: true, email: true } });
            case 'movies': return this.prisma.movie.findMany({ include: { owner: { select: { id: true, name: true } } } });
            case 'reviews': return this.prisma.review.findMany({ include: { user: { select: { id: true, name: true, email: true } }, movie: true } });
            case 'watchlists': return this.prisma.watchlist.findMany({ include: { user: { select: { id: true, name: true, email: true } }, movies: { include: { movie: true } } } });
            case 'watchlistMovies': return this.prisma.watchlistMovie.findMany({ include: { watchlist: true, movie: true } });
        }
    }
    async create(entity, data) {
        this.assertEntity(entity);
        switch (entity) {
            case 'users': {
                if (typeof data.password !== 'string' || data.password.length < 6) {
                    throw new common_1.BadRequestException('A senha deve ter pelo menos 6 caracteres.');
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
    async update(entity, id, data) {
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
                throw new common_1.BadRequestException('Entidades intermediárias não possuem um campo id simples.');
        }
    }
    async remove(entity, id, actorId) {
        this.assertEntity(entity);
        if (entity === 'users') {
            const target = await this.prisma.user.findUnique({ where: { id } });
            if (!target)
                throw new common_1.NotFoundException('Registro não encontrado.');
            if (target.isAdmin) {
                if (target.id === actorId) {
                    throw new common_1.BadRequestException('Você não pode excluir sua própria conta administrativa.');
                }
                const adminCount = await this.prisma.user.count({ where: { isAdmin: true } });
                if (adminCount <= 1) {
                    throw new common_1.BadRequestException('Não é possível excluir o último administrador.');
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
                throw new common_1.BadRequestException('Informe os dois identificadores para excluir esta relação.');
        }
    }
    async removeComposite(entity, firstId, secondId) {
        this.assertEntity(entity);
        if (entity === 'watchlistMovies') {
            const where = { watchlistId_movieId: { watchlistId: firstId, movieId: secondId } };
            const record = await this.prisma.watchlistMovie.findUnique({ where });
            if (!record)
                throw new common_1.NotFoundException('Relação não encontrada.');
            return this.prisma.watchlistMovie.delete({ where });
        }
        throw new common_1.BadRequestException('Esta entidade não usa identificadores compostos.');
    }
    assertEntity(entity) {
        if (!this.entities.has(entity))
            throw new common_1.BadRequestException('Entidade inválida.');
    }
    async findRecord(entity, id) {
        let record;
        switch (entity) {
            case 'users':
                record = await this.prisma.user.findUnique({ where: { id } });
                break;
            case 'movies':
                record = await this.prisma.movie.findUnique({ where: { id } });
                break;
            case 'reviews':
                record = await this.prisma.review.findUnique({ where: { id } });
                break;
            case 'watchlists':
                record = await this.prisma.watchlist.findUnique({ where: { id } });
                break;
            case 'watchlistMovies':
                record = await this.prisma.watchlistMovie.findFirst({ where: { OR: [{ watchlistId: id }, { movieId: id }] } });
                break;
        }
        if (!record)
            throw new common_1.NotFoundException('Registro não encontrado.');
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminService);
//# sourceMappingURL=admin.service.js.map