import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

// Configura o schema, o diretório de migrations, o seed e a conexão usada pela CLI.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node prisma/seed.js',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
});