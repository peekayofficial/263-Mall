import fs from "fs/promises";
import os from "os";
import path from "path";
import { createSeedData } from "./seed";
import { ZimMallDB } from "./types";

const IS_SERVERLESS = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY
);

const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), "mall263-data")
  : path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "263mall-db.json");

const globalForDb = globalThis as unknown as {
  __zimmallDB?: ZimMallDB;
};

let writeQueue: Promise<unknown> = Promise.resolve();

async function ensureDbFile(): Promise<ZimMallDB> {
  if (globalForDb.__zimmallDB) {
    return globalForDb.__zimmallDB;
  }

  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      const raw = await fs.readFile(DB_FILE, "utf-8");
      const parsed = JSON.parse(raw) as ZimMallDB;
      globalForDb.__zimmallDB = parsed;
      return parsed;
    } catch {
      const seed = createSeedData();
      globalForDb.__zimmallDB = seed;
      await fs.writeFile(DB_FILE, JSON.stringify(seed, null, 2), "utf-8").catch(() => undefined);
      return seed;
    }
  } catch {
    const seed = createSeedData();
    globalForDb.__zimmallDB = seed;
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
    globalForDb.__zimmallDB = db;

    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      const tmpFile = `${DB_FILE}.tmp`;
      await fs.writeFile(tmpFile, JSON.stringify(db, null, 2), "utf-8");
      await fs.rename(tmpFile, DB_FILE);
    } catch {
      // Fallback to in-memory state on read-only serverless filesystems
    }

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
