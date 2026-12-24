import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';
import * as schema from './schema';

export const DATABASE_NAME = 'xplist.db';

export const expoDb = openDatabaseSync(DATABASE_NAME, {
  enableChangeListener: true,
});

// Enable WAL mode & foreign key enforcement for reliable offline-first writes
try {
  expoDb.execSync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
} catch {
  // Ignore PRAGMA errors on environments where sync exec is restricted
}

export const db = drizzle(expoDb, { schema });

export type AppDatabase = typeof db;
