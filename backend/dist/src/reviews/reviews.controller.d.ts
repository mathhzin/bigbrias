import { Request } from 'express';
import { AuthUser } from '../auth/auth.types';
import { CreateReviewDto, UpdateReviewDto } from './dto/review.dto';
import { ReviewsService } from './reviews.service';
type AuthenticatedRequest = Request & {
    user: AuthUser;
};
export declare class ReviewsController {
    private readonly reviews;
    constructor(reviews: ReviewsService);
    findMine(request: AuthenticatedRequest): import(".prisma/client").Prisma.PrismaPromise<({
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
    createOrUpdate(dto: CreateReviewDto, request: AuthenticatedRequest): Promise<{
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
    update(id: number, dto: UpdateReviewDto, request: AuthenticatedRequest): Promise<{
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
    remove(id: number, request: AuthenticatedRequest): Promise<void>;
}
export {};
