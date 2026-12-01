import { PrismaService } from '../prisma/prisma.service';
import { CreateMovieDto, UpdateMovieDto } from './dto/movie.dto';
import { AuthUser } from '../auth/auth.types';
export declare class MoviesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(user: AuthUser): import(".prisma/client").Prisma.PrismaPromise<({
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
    findMine(userId: number): import(".prisma/client").Prisma.PrismaPromise<({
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
    create(dto: CreateMovieDto, userId: number): import(".prisma/client").Prisma.Prisma__MovieClient<{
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
    update(id: number, dto: UpdateMovieDto, user: AuthUser): Promise<{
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
    remove(id: number, user: AuthUser): Promise<void>;
    private movieData;
}
