import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto, UpdateReviewDto } from './dto/review.dto';
import { AuthUser } from '../auth/auth.types';
export declare class ReviewsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findMine(userId: number): Prisma.PrismaPromise<({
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
    })[]>;
    createOrUpdate(dto: CreateReviewDto, user: AuthUser): Promise<{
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
    }>;
    update(id: number, dto: UpdateReviewDto, user: AuthUser): Promise<{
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
    }>;
    remove(id: number, user: AuthUser): Promise<void>;
    private comment;
}
