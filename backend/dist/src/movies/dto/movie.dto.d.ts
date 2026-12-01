export declare class MovieDto {
    title: string;
    originalTitle?: string | null;
    synopsis?: string | null;
    releaseYear?: number | null;
    posterUrl?: string | null;
}
export declare class CreateMovieDto extends MovieDto {
}
export declare class UpdateMovieDto extends MovieDto {
}
