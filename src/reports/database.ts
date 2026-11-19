import type { SQLiteDatabase } from 'expo-sqlite';

export async function migrateDatabase(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL');
  await db.withExclusiveTransactionAsync(async (tx) => {
    const current = await tx.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    const version = current?.user_version ?? 0;
    if (version === 0) {
      await tx.execAsync(`
        CREATE TABLE reports (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL CHECK (length(trim(title)) > 0),
          category TEXT NOT NULL,
          note TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
          createdAt INTEGER NOT NULL,
          updatedAt INTEGER NOT NULL,
          latitude REAL,
          longitude REAL,
          accuracy REAL,
          locatedAt INTEGER,
          photoName TEXT
        );
        CREATE INDEX reports_by_date ON reports (updatedAt DESC, id DESC);
        CREATE INDEX reports_by_status ON reports (status, updatedAt DESC, id DESC);
        PRAGMA user_version = 1;
      `);
    }

    if (version < 2) {
      await tx.execAsync(`
        CREATE TABLE report_drafts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          slot INTEGER NOT NULL UNIQUE DEFAULT 1 CHECK (slot = 1),
          title TEXT NOT NULL,
          category TEXT NOT NULL,
          note TEXT NOT NULL,
          latitude REAL,
          longitude REAL,
          accuracy REAL,
          locatedAt INTEGER,
          photoName TEXT
        );
        PRAGMA user_version = 2;
      `);
    }
  });
}
