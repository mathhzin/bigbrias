import { Request } from 'express';
import { AuthUser } from '../auth/auth.types';
import { CreateWatchlistDto } from './dto/create-watchlist.dto';
import { WatchlistsService } from './watchlists.service';
type AuthenticatedRequest = Request & {
    user: AuthUser;
};
export declare class WatchlistsController {
    private readonly watchlists;
    constructor(watchlists: WatchlistsService);
    findAll(request: AuthenticatedRequest): import(".prisma/client").Prisma.PrismaPromise<({
        movies: ({
            movie: {
                id: number;
                createdAt: Date;
                title: string;
                originalTitle: string | null;
                synopsis: string | null;
                releaseYear: number | null;
                posterUrl: string | null;
                ownerId: number | null;
                updatedAt: Date;
            };
        } & {
            movieId: number;
            addedAt: Date;
            watchlistId: number;
        })[];
    } & {
        id: number;
        name: string;
        createdAt: Date;
        userId: number;
    })[]>;
    create(dto: CreateWatchlistDto, request: AuthenticatedRequest): import(".prisma/client").Prisma.Prisma__WatchlistClient<{
        id: number;
        name: string;
        createdAt: Date;
        userId: number;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    update(id: number, dto: CreateWatchlistDto, request: AuthenticatedRequest): Promise<{
        id: number;
        name: string;
        createdAt: Date;
        userId: number;
    }>;
    remove(id: number, request: AuthenticatedRequest): Promise<void>;
    addMovie(id: number, dto: {
        movieId: number;
    }, request: AuthenticatedRequest): Promise<{
        movieId: number;
        addedAt: Date;
        watchlistId: number;
    }>;
    removeMovie(id: number, movieId: number, request: AuthenticatedRequest): Promise<void>;
}
export {};
