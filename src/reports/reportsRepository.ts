import type { SQLiteDatabase, SQLiteRunResult } from 'expo-sqlite';

import type { Report, ReportFields, ReportFilter, ReportStatus, ReportSummary } from './report';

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

export async function createReport(db: SQLiteDatabase, fields: ReportFields) {
  const now = Date.now();
  const result = await db.runAsync(
    'INSERT INTO reports (title, category, note, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)',
    fields.title.trim(),
    fields.category,
    fields.note.trim(),
    now,
    now,
  );
  return result.lastInsertRowId;
}

export function updateReport(db: SQLiteDatabase, id: number, fields: ReportFields) {
  return requireReport(
    db.runAsync(
      'UPDATE reports SET title = ?, category = ?, note = ?, updatedAt = ? WHERE id = ?',
      fields.title.trim(),
      fields.category,
      fields.note.trim(),
      Date.now(),
      id,
    ),
  );
}

export function updateReportStatus(db: SQLiteDatabase, id: number, status: ReportStatus) {
  return requireReport(
    db.runAsync('UPDATE reports SET status = ?, updatedAt = ? WHERE id = ?', status, Date.now(), id),
  );
}

export function deleteReport(db: SQLiteDatabase, id: number) {
  return requireReport(db.runAsync('DELETE FROM reports WHERE id = ?', id));
}

async function requireReport(write: Promise<SQLiteRunResult>) {
  const { changes } = await write;
  if (!changes) throw new Error('This report no longer exists.');
}
