import fs from "fs/promises";
import path from "path";
import { createSeedData } from "./seed";
import { ZimMallDB } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "zimmall-db.json");

let writeQueue: Promise<unknown> = Promise.resolve();

async function ensureDbFile(): Promise<ZimMallDB> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DB_FILE, "utf-8");
    return JSON.parse(raw) as ZimMallDB;
  } catch {
    const seed = createSeedData();
    await fs.writeFile(DB_FILE, JSON.stringify(seed, null, 2), "utf-8");
    return seed;
  }
}

export async function readDB(): Promise<ZimMallDB> {
  return ensureDbFile();
}

export async function updateDB<T>(mutator: (db: ZimMallDB) => Promise<T> | T): Promise<T> {
  const run = writeQueue.then(async () => {
    const db = await ensureDbFile();
    const result = await mutator(db);
    const tmpFile = `${DB_FILE}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(db, null, 2), "utf-8");
    await fs.rename(tmpFile, DB_FILE);
    return result;
  });

  writeQueue = run.catch(() => undefined);
  return run;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
