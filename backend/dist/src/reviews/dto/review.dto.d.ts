export declare class CreateReviewDto {
    movieId: number;
    rating: number;
    comment?: string | null;
}
export declare class UpdateReviewDto {
    rating: number;
    comment?: string | null;
}
