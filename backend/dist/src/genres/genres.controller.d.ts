import { GenresService } from './genres.service';
export declare class GenresController {
    private readonly genres;
    constructor(genres: GenresService);
    findAll(): import(".prisma/client").Prisma.PrismaPromise<{
        id: number;
        name: string;
    }[]>;
}
