import { Request } from 'express';
import { AuthUser } from '../auth/auth.types';
import { AdminService } from './admin.service';
type AuthenticatedRequest = Request & {
    user: AuthUser;
};
export declare class AdminController {
    private readonly admin;
    constructor(admin: AdminService);
    private ensureAdmin;
    findAll(entity: string, request: AuthenticatedRequest): Promise<{
        id: number;
        email: string;
        name: string;
    }[] | ({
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
    })[] | ({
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
    })[] | ({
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
    })[] | ({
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
    })[] | undefined>;
    create(entity: string, data: Record<string, unknown>, request: AuthenticatedRequest): Promise<{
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
    update(entity: string, id: number, data: Record<string, unknown>, request: AuthenticatedRequest): Promise<{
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
    remove(entity: string, id: number, request: AuthenticatedRequest): Promise<{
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
    removeWatchlistMovie(firstId: number, secondId: number, request: AuthenticatedRequest): Promise<{
        movieId: number;
        addedAt: Date;
        watchlistId: number;
    }>;
}
export {};
