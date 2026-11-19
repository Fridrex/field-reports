import type { SQLiteDatabase } from 'expo-sqlite';

import {
  DraftChangedError, savedLocation, type DraftSummary, type ReportAttachments, type ReportDraft, type ReportFields,
} from './report';
import { createReport } from './reportsRepository';

export function getDraftSummary(db: SQLiteDatabase) {
  return db.getFirstAsync<DraftSummary>('SELECT id, title FROM report_drafts WHERE slot = 1');
}

export function getDraft(db: SQLiteDatabase, id: number) {
  return db.getFirstAsync<ReportDraft>('SELECT * FROM report_drafts WHERE id = ?', id);
}

export async function deleteDraft(db: SQLiteDatabase, id: number) {
  const removed = await db.getFirstAsync<{ photoName: string | null }>(
    'DELETE FROM report_drafts WHERE id = ? RETURNING photoName',
    id,
  );
  if (!removed) throw new DraftChangedError();
  return removed.photoName;
}

export async function saveDraft(
  db: SQLiteDatabase,
  fields: ReportFields,
  { photoName, location }: ReportAttachments,
  id?: number,
) {
  let previousPhoto: string | null = null;
  await db.withExclusiveTransactionAsync(async (tx) => {
    const previous = await tx.getFirstAsync<ReportDraft>('SELECT * FROM report_drafts WHERE slot = 1');
    if (previous && id === undefined) {
      throw new DraftChangedError('A draft already exists. Resume it from the report list.');
    }
    if (previous?.id !== id) throw new DraftChangedError();

    // A fresh ID prevents an older editor from publishing a replaced draft.
    if (previous) await deleteDraft(tx, previous.id);
    const point = location ?? (previous ? savedLocation(previous) : undefined);
    await tx.runAsync(
      `INSERT INTO report_drafts (title, category, note, photoName, latitude, longitude, accuracy, locatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      fields.title,
      fields.category,
      fields.note,
      photoName ?? previous?.photoName ?? null,
      point?.latitude ?? null,
      point?.longitude ?? null,
      point?.accuracy ?? null,
      point?.locatedAt ?? null,
    );
    if (photoName) previousPhoto = previous?.photoName ?? null;
  });
  return previousPhoto;
}

export async function publishDraft(
  db: SQLiteDatabase,
  id: number,
  fields: ReportFields,
  { photoName, location }: ReportAttachments,
) {
  let previousPhoto: string | null = null;
  await db.withExclusiveTransactionAsync(async (tx) => {
    const draft = await getDraft(tx, id);
    if (!draft) throw new DraftChangedError();

    await createReport(tx, fields, {
      photoName: photoName ?? draft.photoName ?? undefined,
      location: location ?? savedLocation(draft),
    });
    await deleteDraft(tx, id);
    if (photoName) previousPhoto = draft.photoName;
  });
  return previousPhoto;
}
