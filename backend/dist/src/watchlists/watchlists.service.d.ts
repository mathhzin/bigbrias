import { PrismaService } from '../prisma/prisma.service';
import { CreateWatchlistDto } from './dto/create-watchlist.dto';
import { AuthUser } from '../auth/auth.types';
export declare class WatchlistsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(userId: number): import(".prisma/client").Prisma.PrismaPromise<({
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
    create(dto: CreateWatchlistDto, userId: number): import(".prisma/client").Prisma.Prisma__WatchlistClient<{
        id: number;
        name: string;
        createdAt: Date;
        userId: number;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    update(id: number, dto: CreateWatchlistDto, user: AuthUser): Promise<{
        id: number;
        name: string;
        createdAt: Date;
        userId: number;
    }>;
    remove(id: number, user: AuthUser): Promise<void>;
    addMovie(id: number, movieId: number, user: AuthUser): Promise<{
        movieId: number;
        addedAt: Date;
        watchlistId: number;
    }>;
    removeMovie(id: number, movieId: number, user: AuthUser): Promise<void>;
    private assertOwner;
}
