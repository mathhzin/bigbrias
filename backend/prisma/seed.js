require('dotenv').config();

// Configura o cliente com o adapter SQLite exigido pelo Prisma 7.
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
const { PrismaClient } = require('@prisma/client');

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Insere a conta administrativa e filmes iniciais para testar o catálogo.
async function main() {
  const bcrypt = require('bcryptjs');
  await prisma.user.upsert({
    where: { email: 'admin@filmes.com' },
    update: { isAdmin: true },
    create: {
      name: 'Administrador',
      email: 'admin@filmes.com',
      passwordHash: await bcrypt.hash('admin123', 12),
      isAdmin: true,
    },
  });
  const samples = [
    { title: 'Interestelar', releaseYear: 2014, posterUrl: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', synopsis: 'Uma equipe viaja para além desta galáxia em busca de um novo lar para a humanidade.' },
    { title: 'O Auto da Compadecida', releaseYear: 2000, posterUrl: 'https://image.tmdb.org/t/p/w500/m8eFedsS7vQCZCS8WGp5n1bVD0q.jpg', synopsis: 'As aventuras de João Grilo e Chicó no sertão nordestino.' },
    { title: 'Mad Max: Estrada da Fúria', releaseYear: 2015, posterUrl: 'https://image.tmdb.org/t/p/w500/hA2ple9q4qnwxp3hKVNhroipsir.jpg', synopsis: 'Em um deserto pós-apocalíptico, Max se une a Furiosa em uma fuga eletrizante.' },
  ];

  // Evita duplicar os mesmos filmes quando o seed for executado novamente.
  for (const sample of samples) {
    const movie = sample;
    const exists = await prisma.movie.findFirst({ where: { title: movie.title } });
    if (!exists) {
      await prisma.movie.create({
        data: {
          ...movie,
        },
      });
    } else {
      await prisma.movie.update({
        where: { id: exists.id },
        data: {
          posterUrl: movie.posterUrl,
          synopsis: movie.synopsis,
          releaseYear: movie.releaseYear,
        },
      });
    }
  }
}

main()
  .then(() => console.log('Dados iniciais inseridos.'))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());