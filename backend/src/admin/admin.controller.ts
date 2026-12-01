import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthUser } from '../auth/auth.types';
import { AdminService } from './admin.service';

type AuthenticatedRequest = Request & { user: AuthUser };

@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  private async ensureAdmin(request: AuthenticatedRequest) {
    if (!(await this.admin.isAdmin(request.user.id))) {
      throw new ForbiddenException('Acesso restrito a administradores.');
    }
  }

  @Get(':entity')
  async findAll(@Param('entity') entity: string, @Req() request: AuthenticatedRequest) {
    await this.ensureAdmin(request);
    return this.admin.findAll(entity);
  }

  @Post(':entity')
  async create(@Param('entity') entity: string, @Body() data: Record<string, unknown>, @Req() request: AuthenticatedRequest) {
    await this.ensureAdmin(request);
    return this.admin.create(entity, data);
  }

  @Put(':entity/:id')
  async update(@Param('entity') entity: string, @Param('id', ParseIntPipe) id: number, @Body() data: Record<string, unknown>, @Req() request: AuthenticatedRequest) {
    await this.ensureAdmin(request);
    return this.admin.update(entity, id, data);
  }

  @Delete(':entity/:id')
  async remove(@Param('entity') entity: string, @Param('id', ParseIntPipe) id: number, @Req() request: AuthenticatedRequest) {
    await this.ensureAdmin(request);
    return this.admin.remove(entity, id, request.user.id);
  }

  @Delete('watchlistMovies/:firstId/:secondId')
  async removeWatchlistMovie(
    @Param('firstId', ParseIntPipe) firstId: number,
    @Param('secondId', ParseIntPipe) secondId: number,
    @Req() request: AuthenticatedRequest,
  ) {
    await this.ensureAdmin(request);
    return this.admin.removeComposite('watchlistMovies', firstId, secondId);
  }
}
