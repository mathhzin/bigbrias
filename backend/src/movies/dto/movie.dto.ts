import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class MovieDto {
  @Type(() => String)
  @IsString()
  @MinLength(1)
  title!: string;

  @IsOptional()
  @IsString()
  originalTitle?: string | null;

  @IsOptional()
  @IsString()
  synopsis?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  releaseYear?: number | null;

  @IsOptional()
  @IsString()
  posterUrl?: string | null;

}

export class CreateMovieDto extends MovieDto {}
export class UpdateMovieDto extends MovieDto {}