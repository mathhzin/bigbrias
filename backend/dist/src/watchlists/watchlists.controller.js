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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WatchlistsController = void 0;
const common_1 = require("@nestjs/common");
const create_watchlist_dto_1 = require("./dto/create-watchlist.dto");
const watchlists_service_1 = require("./watchlists.service");
let WatchlistsController = class WatchlistsController {
    constructor(watchlists) {
        this.watchlists = watchlists;
    }
    findAll(request) {
        return this.watchlists.findAll(request.user.id);
    }
    create(dto, request) {
        return this.watchlists.create(dto, request.user.id);
    }
    update(id, dto, request) {
        return this.watchlists.update(id, dto, request.user);
    }
    remove(id, request) {
        return this.watchlists.remove(id, request.user);
    }
    addMovie(id, dto, request) {
        return this.watchlists.addMovie(id, dto.movieId, request.user);
    }
    removeMovie(id, movieId, request) {
        return this.watchlists.removeMovie(id, movieId, request.user);
    }
};
exports.WatchlistsController = WatchlistsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], WatchlistsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_watchlist_dto_1.CreateWatchlistDto, Object]),
    __metadata("design:returntype", void 0)
], WatchlistsController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, create_watchlist_dto_1.CreateWatchlistDto, Object]),
    __metadata("design:returntype", void 0)
], WatchlistsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", void 0)
], WatchlistsController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':id/movies'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object, Object]),
    __metadata("design:returntype", void 0)
], WatchlistsController.prototype, "addMovie", null);
__decorate([
    (0, common_1.Delete)(':id/movies/:movieId'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Param)('movieId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, Object]),
    __metadata("design:returntype", void 0)
], WatchlistsController.prototype, "removeMovie", null);
exports.WatchlistsController = WatchlistsController = __decorate([
    (0, common_1.Controller)('watchlists'),
    __metadata("design:paramtypes", [watchlists_service_1.WatchlistsService])
], WatchlistsController);
//# sourceMappingURL=watchlists.controller.js.map