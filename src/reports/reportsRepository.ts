import type { SQLiteDatabase, SQLiteRunResult } from 'expo-sqlite';

import type { Report, ReportFields, ReportFilter, ReportLocation, ReportStatus, ReportSummary } from './report';

type ReportAttachments = { photoName?: string; location?: ReportLocation };

export function listReports(db: SQLiteDatabase, filter: ReportFilter) {
  const columns = 'id, title, category, status, updatedAt';
  const order = 'ORDER BY updatedAt DESC, id DESC';
  return filter === 'all'
    ? db.getAllAsync<ReportSummary>(`SELECT ${columns} FROM reports ${order}`)
    : db.getAllAsync<ReportSummary>(
        `SELECT ${columns} FROM reports WHERE status = ? ${order}`,
        filter,
      );
}

export function getReport(db: SQLiteDatabase, id: number) {
  return db.getFirstAsync<Report>('SELECT * FROM reports WHERE id = ?', id);
}

export async function createReport(
  db: SQLiteDatabase,
  fields: ReportFields,
  { photoName, location }: ReportAttachments = {},
) {
  const now = Date.now();
  const result = await db.runAsync(
    `INSERT INTO reports
     (title, category, note, createdAt, updatedAt, photoName, latitude, longitude, accuracy, locatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    fields.title.trim(),
    fields.category,
    fields.note.trim(),
    now,
    now,
    photoName ?? null,
    location?.latitude ?? null,
    location?.longitude ?? null,
    location?.accuracy ?? null,
    location?.locatedAt ?? null,
  );
  return result.lastInsertRowId;
}

export async function updateReport(
  db: SQLiteDatabase,
  id: number,
  fields: ReportFields,
  { photoName, location }: ReportAttachments = {},
) {
  const locationSql = location ? ', latitude = ?, longitude = ?, accuracy = ?, locatedAt = ?' : '';
  const locationParams = location
    ? [location.latitude, location.longitude, location.accuracy, location.locatedAt]
    : [];

  function update(connection: SQLiteDatabase) {
    return requireReport(connection.runAsync(
      `UPDATE reports
       SET title = ?, category = ?, note = ?, updatedAt = ?, photoName = COALESCE(?, photoName)${locationSql}
       WHERE id = ?`,
      fields.title.trim(),
      fields.category,
      fields.note.trim(),
      Date.now(),
      photoName ?? null,
      ...locationParams,
      id,
    ));
  }

  if (!photoName) {
    await update(db);
    return null;
  }

  let previous: string | null = null;
  await db.withExclusiveTransactionAsync(async (tx) => {
    previous = (await getReport(tx, id))?.photoName ?? null;
    await update(tx);
  });
  return previous;
}

export function updateReportStatus(db: SQLiteDatabase, id: number, status: ReportStatus) {
  return requireReport(
    db.runAsync('UPDATE reports SET status = ?, updatedAt = ? WHERE id = ?', status, Date.now(), id),
  );
}

export async function deleteReport(db: SQLiteDatabase, id: number) {
  const removed = await db.getFirstAsync<{ photoName: string | null }>(
    'DELETE FROM reports WHERE id = ? RETURNING photoName',
    id,
  );
  if (!removed) throw new Error('This report no longer exists.');
  return removed.photoName;
}

async function requireReport(write: Promise<SQLiteRunResult>) {
  const { changes } = await write;
  if (!changes) throw new Error('This report no longer exists.');
}
