import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Req } from '@nestjs/common';
import { Request } from 'express';
import { AuthUser } from '../auth/auth.types';
import { CreateWatchlistDto } from './dto/create-watchlist.dto';
import { WatchlistsService } from './watchlists.service';

type AuthenticatedRequest = Request & { user: AuthUser };

@Controller('watchlists')
export class WatchlistsController {
  constructor(private readonly watchlists: WatchlistsService) {}

  @Get()
  findAll(@Req() request: AuthenticatedRequest) {
    return this.watchlists.findAll(request.user.id);
  }

  @Post()
  create(
    @Body() dto: CreateWatchlistDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.watchlists.create(dto, request.user.id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateWatchlistDto, @Req() request: AuthenticatedRequest) {
    return this.watchlists.update(id, dto, request.user);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Req() request: AuthenticatedRequest) {
    return this.watchlists.remove(id, request.user);
  }

  @Post(':id/movies')
  addMovie(@Param('id', ParseIntPipe) id: number, @Body() dto: { movieId: number }, @Req() request: AuthenticatedRequest) {
    return this.watchlists.addMovie(id, dto.movieId, request.user);
  }

  @Delete(':id/movies/:movieId')
  removeMovie(@Param('id', ParseIntPipe) id: number, @Param('movieId', ParseIntPipe) movieId: number, @Req() request: AuthenticatedRequest) {
    return this.watchlists.removeMovie(id, movieId, request.user);
  }
}