import { PrismaService } from '../prisma/prisma.service';
export declare class AdminService {
    private readonly prisma;
    private readonly entities;
    constructor(prisma: PrismaService);
    isAdmin(userId: number): Promise<boolean>;
    findAll(entity: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: number;
        email: string;
        name: string;
    }[]> | import(".prisma/client").Prisma.PrismaPromise<({
        owner: {
            id: number;
            name: string;
        } | null;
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
    })[]> | import(".prisma/client").Prisma.PrismaPromise<({
        user: {
            id: number;
            email: string;
            name: string;
        };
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
        id: number;
        createdAt: Date;
        updatedAt: Date;
        rating: number;
        comment: string | null;
        userId: number;
        movieId: number;
    })[]> | import(".prisma/client").Prisma.PrismaPromise<({
        user: {
            id: number;
            email: string;
            name: string;
        };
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
    })[]> | import(".prisma/client").Prisma.PrismaPromise<({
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
        watchlist: {
            id: number;
            name: string;
            createdAt: Date;
            userId: number;
        };
    } & {
        movieId: number;
        addedAt: Date;
        watchlistId: number;
    })[]> | undefined;
    create(entity: string, data: Record<string, unknown>): Promise<{
        id: number;
        email: string;
        name: string;
        passwordHash: string;
        isAdmin: boolean;
        createdAt: Date;
    } | {
        id: number;
        createdAt: Date;
        title: string;
        originalTitle: string | null;
        synopsis: string | null;
        releaseYear: number | null;
        posterUrl: string | null;
        ownerId: number | null;
        updatedAt: Date;
    } | {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        rating: number;
        comment: string | null;
        userId: number;
        movieId: number;
    } | {
        id: number;
        name: string;
        createdAt: Date;
        userId: number;
    } | {
        movieId: number;
        addedAt: Date;
        watchlistId: number;
    } | undefined>;
    update(entity: string, id: number, data: Record<string, unknown>): Promise<{
        id: number;
        email: string;
        name: string;
        passwordHash: string;
        isAdmin: boolean;
        createdAt: Date;
    } | {
        id: number;
        createdAt: Date;
        title: string;
        originalTitle: string | null;
        synopsis: string | null;
        releaseYear: number | null;
        posterUrl: string | null;
        ownerId: number | null;
        updatedAt: Date;
    } | {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        rating: number;
        comment: string | null;
        userId: number;
        movieId: number;
    } | {
        id: number;
        name: string;
        createdAt: Date;
        userId: number;
    } | undefined>;
    remove(entity: string, id: number, actorId: number): Promise<{
        id: number;
        email: string;
        name: string;
        passwordHash: string;
        isAdmin: boolean;
        createdAt: Date;
    } | {
        id: number;
        createdAt: Date;
        title: string;
        originalTitle: string | null;
        synopsis: string | null;
        releaseYear: number | null;
        posterUrl: string | null;
        ownerId: number | null;
        updatedAt: Date;
    } | {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        rating: number;
        comment: string | null;
        userId: number;
        movieId: number;
    } | {
        id: number;
        name: string;
        createdAt: Date;
        userId: number;
    } | undefined>;
    removeComposite(entity: string, firstId: number, secondId: number): Promise<{
        movieId: number;
        addedAt: Date;
        watchlistId: number;
    }>;
    private assertEntity;
    private findRecord;
}
