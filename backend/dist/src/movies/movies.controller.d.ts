import { Request } from 'express';
import { AuthUser } from '../auth/auth.types';
import { CreateMovieDto, UpdateMovieDto } from './dto/movie.dto';
import { MoviesService } from './movies.service';
type AuthenticatedRequest = Request & {
    user: AuthUser;
};
export declare class MoviesController {
    private readonly movies;
    constructor(movies: MoviesService);
    findAll(request: AuthenticatedRequest): import(".prisma/client").Prisma.PrismaPromise<({
        reviews: ({
            user: {
                id: number;
                name: string;
            };
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            rating: number;
            comment: string | null;
            userId: number;
            movieId: number;
        })[];
    } & {
        id: number;
        createdAt: Date;
        title: string;
        originalTitle: string | null;
        synopsis: string | null;
        releaseYear: number | null;
        posterUrl: string | null;
        ownerId: number | null;
        updatedAt: Date;
    })[]>;
    discover(query?: string): Promise<{
        externalId: number;
        title: string;
        originalTitle: string | null;
        synopsis: string | null;
        releaseYear: number | null;
        posterUrl: string | null;
    }[]>;
    findMine(request: AuthenticatedRequest): import(".prisma/client").Prisma.PrismaPromise<({
        reviews: ({
            user: {
                id: number;
                name: string;
            };
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            rating: number;
            comment: string | null;
            userId: number;
            movieId: number;
        })[];
    } & {
        id: number;
        createdAt: Date;
        title: string;
        originalTitle: string | null;
        synopsis: string | null;
        releaseYear: number | null;
        posterUrl: string | null;
        ownerId: number | null;
        updatedAt: Date;
    })[]>;
    create(dto: CreateMovieDto, request: AuthenticatedRequest): import(".prisma/client").Prisma.Prisma__MovieClient<{
        reviews: ({
            user: {
                id: number;
                name: string;
            };
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            rating: number;
            comment: string | null;
            userId: number;
            movieId: number;
        })[];
    } & {
        id: number;
        createdAt: Date;
        title: string;
        originalTitle: string | null;
        synopsis: string | null;
        releaseYear: number | null;
        posterUrl: string | null;
        ownerId: number | null;
        updatedAt: Date;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    update(id: number, dto: UpdateMovieDto, request: AuthenticatedRequest): Promise<{
        reviews: ({
            user: {
                id: number;
                name: string;
            };
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            rating: number;
            comment: string | null;
            userId: number;
            movieId: number;
        })[];
    } & {
        id: number;
        createdAt: Date;
        title: string;
        originalTitle: string | null;
        synopsis: string | null;
        releaseYear: number | null;
        posterUrl: string | null;
        ownerId: number | null;
        updatedAt: Date;
    }>;
    remove(id: number, request: AuthenticatedRequest): Promise<void>;
}
export {};
