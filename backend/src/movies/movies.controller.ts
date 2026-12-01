import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthUser } from '../auth/auth.types';
import { Public } from '../auth/public.decorator';
import { CreateMovieDto, UpdateMovieDto } from './dto/movie.dto';
import { MoviesService } from './movies.service';

type AuthenticatedRequest = Request & { user: AuthUser };

@Controller('movies')
export class MoviesController {
  constructor(private readonly movies: MoviesService) {}

  @Get()
  findAll(@Req() request: AuthenticatedRequest) {
    return this.movies.findAll(request.user);
  }

  @Public()
  @Get('discover')
  discover(@Query('query') query?: string) {
    return this.movies.discover(query);
  }

  @Get('mine')
  findMine(@Req() request: AuthenticatedRequest) {
    return this.movies.findMine(request.user.id);
  }

  @Post()
  create(
    @Body() dto: CreateMovieDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.movies.create(dto, request.user.id);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMovieDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.movies.update(id, dto, request.user);
  }

  @HttpCode(204)
  @Delete(':id')
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    await this.movies.remove(id, request.user);
  }
}