import fs from 'fs';
import os from 'os';
import path from 'path';
import { createSeedDatabase, type DemoDatabase } from './demo-seed';

const PROJECT_DB_PATH = path.join(process.cwd(), 'data', 'demo-db.json');
const TMP_DB_PATH = path.join(os.tmpdir(), 'ecom26-organic-demo-db.json');

const globalForDb = globalThis as unknown as {
  __organicDemoDb?: DemoDatabase;
  __organicDbPath?: string;
};

function resolveWritableDbPath(): string | null {
  if (globalForDb.__organicDbPath) return globalForDb.__organicDbPath;

  for (const candidate of [PROJECT_DB_PATH, TMP_DB_PATH]) {
    try {
      const dir = path.dirname(candidate);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      if (!fs.existsSync(candidate)) {
        const seed = createSeedDatabase();
        fs.writeFileSync(candidate, JSON.stringify(seed, null, 2), 'utf8');
      } else {
        fs.accessSync(candidate, fs.constants.R_OK | fs.constants.W_OK);
      }
      globalForDb.__organicDbPath = candidate;
      return candidate;
    } catch {
      // Try next writable location
    }
  }
  return null;
}

/** Recalculate category product counts and product review summaries after mutations. */
export function syncDerivedCounts(db: DemoDatabase): DemoDatabase {
  const activeProducts = db.products.filter((p) => !p.isDeleted);

  for (const category of db.categories) {
    category.productCount = activeProducts.filter(
      (p) =>
        p.mainCategorySlug === category.slug ||
        p.mainCategory.toLowerCase() === category.name.toLowerCase()
    ).length;
  }

  for (const product of db.products) {
    const count = product.reviews.length;
    product.reviewCount = count;
    product.total_reviews = count;
    if (count > 0) {
      const sum = product.reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0);
      product.rating = Number((sum / count).toFixed(1));
    }
    product.is_stockout = product.stock <= 0;
  }

  return db;
}

/** Read the current demo database (synced with disk when writable). */
export function getDemoDb(): DemoDatabase {
  const dbPath = resolveWritableDbPath();
  if (dbPath) {
    try {
      const raw = fs.readFileSync(dbPath, 'utf8');
      const parsed = JSON.parse(raw) as DemoDatabase;
      globalForDb.__organicDemoDb = parsed;
      return parsed;
    } catch {
      // Fallback to memory cache / seed
    }
  }

  if (!globalForDb.__organicDemoDb) {
    globalForDb.__organicDemoDb = createSeedDatabase();
  }
  return globalForDb.__organicDemoDb;
}

/** Persist an updated demo database and return the synced state. */
export function saveDemoDb(db: DemoDatabase): DemoDatabase {
  const synced = syncDerivedCounts(db);
  globalForDb.__organicDemoDb = synced;

  const dbPath = resolveWritableDbPath();
  if (dbPath) {
    try {
      fs.writeFileSync(dbPath, JSON.stringify(synced, null, 2), 'utf8');
    } catch {
      // Keep in-memory state if write fails
    }
  }

  return synced;
}

/** Mutate the demo database atomically and persist changes. */
export function updateDemoDb<T>(mutator: (db: DemoDatabase) => T): T {
  const db = getDemoDb();
  const result = mutator(db);
  saveDemoDb(db);
  return result;
}

/** Reset the demo database back to initial seed data. */
export function resetDemoDb(): DemoDatabase {
  const fresh = createSeedDatabase();
  return saveDemoDb(fresh);
}
