# Database

- Prisma ORM
- PostgreSQL
- AdminerEvo

## Migration

Run `npm run migrate <name>`.

Alternatively you can manually run `npx prisma migrate dev --name <name>` to create migration and then run `npx prisma generate` to update client. This approach will not replace the depracated `SERIAL`.

## Upgrading Prisma

The Docker image runs migrations with a separate Prisma CLI installed from `prisma-cli/` (its own `package.json` and `package-lock.json`). When you bump `prisma` or `@next/env` in the root `package.json`, set the same exact versions in `prisma-cli/package.json` and run `npm install --package-lock-only` in `prisma-cli/`. The Docker build fails if the versions differ.

## Seeding

Run `npm run seed` to fill the DB with 1000 published test images from 2015–2026 and 33 test articles (3 per year with images; each has a cover image and a gallery of photos from its day). The files are 16×16 single-colour squares, the DB rows carry full-size dimensions in common aspect ratios. They are owned by the `seed-gallery@example.invalid` user and stored in `public/galerie/_seed/`. Seeding removes previous test data first, never overwrites a file and stops if the folder holds files it didn't create.

Run `npm run seed:clean` to remove all test images and articles (the seed user's rows and their files). Real content is never touched.

The database has to be migrated first (`npx prisma generate`).

## Adminer

On port [8080](http://localhost:8080/) is running Adminer. To serve Prisma Studio run `npx prisma studio`.
