/**
 * Fills the DB with generated test images and articles, or removes them with `--clean`.
 *
 * Rows are owned by the seed user and files live in `public/galerie/_seed/`. Cleaning removes only
 * the seed user's rows and the files they point to, and seeding never overwrites a file.
 */
import { mkdir, readdir, rm, rmdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import nextEnv from '@next/env';
import { PrismaPg } from '@prisma/adapter-pg';
import sharp from 'sharp';
import { postgresUrl } from '../src/lib/utilities/postgres-url';
import { PrismaClient } from './generated/client';

// src/lib/prisma.ts can't be used here: plain Node can't take named imports from CommonJS @next/env
nextEnv.loadEnvConfig(process.cwd());
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: postgresUrl(true) }),
});

// .invalid is a reserved domain, so this can never be a real user
// kept from the gallery-only seed so older seeded rows still get cleaned
const SEED_EMAIL = 'seed-gallery@example.invalid';
const PUBLIC_DIR = path.join(process.cwd(), 'public');
const SEED_DIR = '/galerie/_seed';
const FILE_SIZE = 16;
const LONG_SIDE = 1200;
const RATIOS = [3 / 2, 2 / 3, 4 / 3, 3 / 4, 16 / 9, 1];

// uneven on purpose: a nearly empty year, a big one and a year without images (2020)
const IMAGES_PER_YEAR: Record<number, number> = {
  2026: 40,
  2025: 250,
  2024: 120,
  2023: 90,
  2022: 10,
  2021: 75,
  2019: 110,
  2018: 65,
  2017: 95,
  2016: 55,
  2015: 90,
};
const POSTS_PER_YEAR = 3;
const IMAGES_PER_POST = 12;

let seed = 42;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

function pick<T>(items: T[]) {
  return items[Math.floor(random() * items.length)];
}

/** Random dates within `year`, mostly in the summer camp months, newest first. */
function datesIn(year: number, count: number) {
  return Array.from({ length: count }, () => {
    const summer = random() < 0.7;
    const start = Date.UTC(year, summer ? 6 : 0, 1);
    const end = summer ? Date.UTC(year, 8, 1) : Date.UTC(year + 1, 0, 1);
    return new Date(start + Math.floor(random() * (end - start)));
  }).sort((a, b) => b.getTime() - a.getTime());
}

/** Full-size dimensions for the DB; the file itself is a tiny square that the browser scales. */
function sizeFor(ratio: number) {
  return ratio >= 1
    ? { width: LONG_SIDE, height: Math.round(LONG_SIDE / ratio) }
    : { width: Math.round(LONG_SIDE * ratio), height: LONG_SIDE };
}

// muted channel range keeps the gallery calm to look at
async function writeSolid(file: string) {
  const channel = () => 80 + Math.floor(random() * 120);
  const png = await sharp({
    create: {
      width: FILE_SIZE,
      height: FILE_SIZE,
      channels: 3,
      background: { r: channel(), g: channel(), b: channel() },
    },
  })
    .png()
    .toBuffer();
  await writeFile(file, png, { flag: 'wx' });
}

async function isEmptyOrMissing(dir: string) {
  try {
    return (await readdir(dir, { recursive: true })).length === 0;
  } catch {
    return true;
  }
}

/** Removes `dir` and its subfolders as long as they are empty, keeping anything else in place. */
async function removeEmptyDirs(dir: string) {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  for (const entry of entries) {
    if (entry.isDirectory()) await removeEmptyDirs(path.join(dir, entry.name));
  }
  await rmdir(dir).catch(() => {});
}

async function clean() {
  const posts = await prisma.post.deleteMany({
    where: { author: { email: SEED_EMAIL } },
  });
  console.log(`Removed ${posts.count} seeded posts.`);
  const where = {
    author: { email: SEED_EMAIL },
    src: { startsWith: `${SEED_DIR}/` },
  };
  const rows = await prisma.image.findMany({ where, select: { src: true } });
  await Promise.all(rows.map(({ src }) => rm(path.join(PUBLIC_DIR, src), { force: true })));
  await prisma.image.deleteMany({ where });
  await removeEmptyDirs(path.join(PUBLIC_DIR, SEED_DIR));
  console.log(`Removed ${rows.length} seeded images.`);
}

async function assertSeedDirFree() {
  const foreign = await prisma.image.count({
    where: {
      src: { startsWith: `${SEED_DIR}/` },
      author: { email: { not: SEED_EMAIL } },
    },
  });
  if (foreign > 0) throw new Error(`${foreign} images of other users are in ${SEED_DIR}.`);
  if (!(await isEmptyOrMissing(path.join(PUBLIC_DIR, SEED_DIR)))) {
    throw new Error(`public${SEED_DIR} contains files the seed didn't create.`);
  }
}

async function seedGallery() {
  await assertSeedDirFree();
  const user = await prisma.user.upsert({
    where: { email: SEED_EMAIL },
    update: {},
    create: { email: SEED_EMAIL, name: 'Seed' },
  });

  const rows = [];
  for (const [year, count] of Object.entries(IMAGES_PER_YEAR)) {
    for (const [index, createdAt] of datesIn(Number(year), count).entries()) {
      const day = createdAt.toISOString().slice(0, 10);
      const src = `${SEED_DIR}/${day}/${String(index).padStart(3, '0')}.png`;
      await mkdir(path.join(PUBLIC_DIR, SEED_DIR, day), { recursive: true });
      await writeSolid(path.join(PUBLIC_DIR, src));
      rows.push({
        src,
        alt: `Testovací fotka ${day} #${index}`,
        ...sizeFor(pick(RATIOS)),
        published: true,
        authorId: user.id,
        createdAt,
      });
    }
  }

  const images = await prisma.image.createManyAndReturn({
    data: rows,
    select: { id: true, src: true, createdAt: true },
  });
  console.log(`Created ${images.length} seeded images.`);
  return { user, images };
}

function postContent(day: string) {
  return `Den na táboře Oskar, ${day}.

## Dopoledne

Ráno jsme vyrazili na **výpravu** k rybníku. Cestou jsme hráli hru na *zvědy* a hledali stopy.

- snídaně u ohně
- etapová hra
- koupání

## Odpoledne

Odpoledne jsme stavěli přístřešky a večer zpívali u táboráku.`;
}

/** Per year, one post for each of the days with the most images; the day's photos become its gallery. */
async function seedPosts(authorId: string, images: { id: number; src: string; createdAt: Date }[]) {
  const byDay = Map.groupBy(images, ({ src }) => src.split('/').at(-2)!);
  const byYear = Map.groupBy([...byDay.entries()], ([day]) => day.slice(0, 4));
  let count = 0;
  for (const days of byYear.values()) {
    const busiest = days.sort((a, b) => b[1].length - a[1].length).slice(0, POSTS_PER_YEAR);
    for (const [day, dayImages] of busiest) {
      const [cover, ...gallery] = dayImages.slice(0, IMAGES_PER_POST + 1);
      await prisma.post.create({
        data: {
          title: `Táborový den ${day}`,
          content: postContent(day),
          published: true,
          authorId,
          createdAt: cover.createdAt,
          imageId: cover.id,
          images: { connect: gallery.map(({ id }) => ({ id })) },
        },
      });
      count++;
    }
  }
  console.log(`Created ${count} seeded posts.`);
}

try {
  await clean();
  if (!process.argv.includes('--clean')) {
    const { user, images } = await seedGallery();
    await seedPosts(user.id, images);
  }
} finally {
  await prisma.$disconnect();
}
