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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const admin_service_1 = require("./admin.service");
let AdminController = class AdminController {
    constructor(admin) {
        this.admin = admin;
    }
    async ensureAdmin(request) {
        if (!(await this.admin.isAdmin(request.user.id))) {
            throw new common_1.ForbiddenException('Acesso restrito a administradores.');
        }
    }
    async findAll(entity, request) {
        await this.ensureAdmin(request);
        return this.admin.findAll(entity);
    }
    async create(entity, data, request) {
        await this.ensureAdmin(request);
        return this.admin.create(entity, data);
    }
    async update(entity, id, data, request) {
        await this.ensureAdmin(request);
        return this.admin.update(entity, id, data);
    }
    async remove(entity, id, request) {
        await this.ensureAdmin(request);
        return this.admin.remove(entity, id, request.user.id);
    }
    async removeWatchlistMovie(firstId, secondId, request) {
        await this.ensureAdmin(request);
        return this.admin.removeComposite('watchlistMovies', firstId, secondId);
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)(':entity'),
    __param(0, (0, common_1.Param)('entity')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(':entity'),
    __param(0, (0, common_1.Param)('entity')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':entity/:id'),
    __param(0, (0, common_1.Param)('entity')),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':entity/:id'),
    __param(0, (0, common_1.Param)('entity')),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "remove", null);
__decorate([
    (0, common_1.Delete)('watchlistMovies/:firstId/:secondId'),
    __param(0, (0, common_1.Param)('firstId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Param)('secondId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "removeWatchlistMovie", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)('admin'),
    __metadata("design:paramtypes", [admin_service_1.AdminService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map