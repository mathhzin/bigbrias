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
exports.WatchlistsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let WatchlistsService = class WatchlistsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll(userId) {
        return this.prisma.watchlist.findMany({
            where: { userId },
            include: { movies: { include: { movie: true } } },
        });
    }
    create(dto, userId) {
        return this.prisma.watchlist.create({
            data: { name: dto.name.trim(), userId },
        });
    }
    async update(id, dto, user) {
        await this.assertOwner(id, user);
        return this.prisma.watchlist.update({ where: { id }, data: { name: dto.name.trim() } });
    }
    async remove(id, user) {
        await this.assertOwner(id, user);
        await this.prisma.watchlist.delete({ where: { id } });
    }
    async addMovie(id, movieId, user) {
        await this.assertOwner(id, user);
        return this.prisma.watchlistMovie.create({ data: { watchlistId: id, movieId } });
    }
    async removeMovie(id, movieId, user) {
        await this.assertOwner(id, user);
        await this.prisma.watchlistMovie.delete({ where: { watchlistId_movieId: { watchlistId: id, movieId } } });
    }
    async assertOwner(id, user) {
        const watchlist = await this.prisma.watchlist.findUnique({ where: { id } });
        if (!watchlist)
            throw new common_1.NotFoundException('Lista não encontrada.');
        if (!user.isAdmin && watchlist.userId !== user.id)
            throw new common_1.ForbiddenException('Você só pode alterar suas listas.');
    }
};
exports.WatchlistsService = WatchlistsService;
exports.WatchlistsService = WatchlistsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], WatchlistsService);
//# sourceMappingURL=watchlists.service.js.map