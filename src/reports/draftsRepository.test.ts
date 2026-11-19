import { afterEach, beforeEach, expect, test } from '@jest/globals';
import type { SQLiteDatabase } from 'expo-sqlite';
import { mkdtempSync, rmSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import { migrateDatabase } from './database';
import { deleteDraft, getDraft, getDraftSummary, publishDraft, saveDraft } from './draftsRepository';
import { DraftChangedError, savedLocation, type ReportFields } from './report';
import { getReport, listReferencedPhotos, listReports } from './reportsRepository';

const fields: ReportFields = { title: '', category: 'Paths', note: 'North gate' };
const attachments = {
  photoName: 'draft.jpg',
  location: { latitude: 55.8812, longitude: -4.43, accuracy: 12.4, locatedAt: 1795000000000 },
};

let folder: string;
let path: string;
let sqlite: DatabaseSync;

const connection = {
  execAsync: async (sql: string) => sqlite.exec(sql),
  getFirstAsync: async (sql: string, ...params: SQLInputValue[]) => sqlite.prepare(sql).get(...params) ?? null,
  getAllAsync: async (sql: string, ...params: SQLInputValue[]) => sqlite.prepare(sql).all(...params),
  runAsync: async (sql: string, ...params: SQLInputValue[]) => {
    const { changes, lastInsertRowid } = sqlite.prepare(sql).run(...params);
    return { changes, lastInsertRowId: lastInsertRowid };
  },
  async withExclusiveTransactionAsync(work: (tx: SQLiteDatabase) => Promise<void>) {
    sqlite.exec('BEGIN');
    try {
      await work(db);
      sqlite.exec('COMMIT');
    } catch (error) {
      sqlite.exec('ROLLBACK');
      throw error;
    }
  },
};
const db = connection as unknown as SQLiteDatabase;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'field-reports-'));
  path = join(folder, 'reports.db');
  sqlite = new DatabaseSync(path);
});

afterEach(() => {
  sqlite.close();
  rmSync(path, { force: true });
  rmdirSync(folder);
});

async function reopen() {
  sqlite.close();
  sqlite = new DatabaseSync(path);
  await migrateDatabase(db);
}

async function draftId() {
  const draft = await getDraftSummary(db);
  if (!draft) throw new Error('Expected a saved draft');
  return draft.id;
}

test('migrates a v1 database and restores a draft with attachments after reopening', async () => {
  sqlite.exec(`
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
    INSERT INTO reports (title, category, note, createdAt, updatedAt, photoName)
    VALUES ('Old report', 'Paths', 'Old note', 1, 1, 'report.jpg');
    PRAGMA user_version = 1;
  `);
  await migrateDatabase(db);
  expect(sqlite.prepare('PRAGMA user_version').get()).toEqual({ user_version: 2 });
  expect(await getReport(db, 1)).toMatchObject({ title: 'Old report', photoName: 'report.jpg' });

  await saveDraft(db, fields, attachments);
  const id = await draftId();
  await reopen();
  const draft = await getDraft(db, id);
  expect(draft).toMatchObject({ ...fields, photoName: 'draft.jpg' });
  expect(draft && savedLocation(draft)).toEqual(attachments.location);
  expect(await listReferencedPhotos(db)).toEqual(expect.arrayContaining([
    { photoName: 'draft.jpg' }, { photoName: 'report.jpg' },
  ]));
});

test('keeps one draft and rejects actions from an older editor', async () => {
  await migrateDatabase(db);
  await saveDraft(db, fields, attachments);
  const id = await draftId();
  await expect(saveDraft(db, fields, {})).rejects.toThrow('A draft already exists');
  await expect(saveDraft(db, { ...fields, note: 'West gate' }, {}, id)).resolves.toBeNull();
  const latest = await draftId();
  expect(latest).not.toBe(id);
  await expect(deleteDraft(db, id)).rejects.toThrow(DraftChangedError);
  await expect(publishDraft(db, id, { ...fields, title: 'Broken path' }, {})).rejects.toThrow(DraftChangedError);
  expect(await getDraft(db, latest)).toMatchObject({ note: 'West gate', photoName: 'draft.jpg' });
  await expect(deleteDraft(db, latest)).resolves.toBe('draft.jpg');
  expect(await getDraftSummary(db)).toBeNull();
  expect(await listReferencedPhotos(db)).toEqual([]);
});

test('rolls back a failed move and publishes only once after a retry', async () => {
  await migrateDatabase(db);
  await saveDraft(db, fields, attachments);
  const id = await draftId();
  const complete = { ...fields, title: 'Broken path' };
  sqlite.exec(`
    CREATE TRIGGER fail_draft_delete BEFORE DELETE ON report_drafts
    BEGIN SELECT RAISE(ABORT, 'Could not delete draft'); END;
  `);
  await expect(publishDraft(db, id, complete, {})).rejects.toThrow('Could not delete draft');
  expect(await listReports(db, 'all')).toEqual([]);
  expect(await getDraft(db, id)).toMatchObject({ photoName: 'draft.jpg' });

  sqlite.exec('DROP TRIGGER fail_draft_delete');
  await expect(publishDraft(db, id, complete, {})).resolves.toBeNull();
  await reopen();
  await expect(publishDraft(db, id, complete, {})).rejects.toThrow(DraftChangedError);
  const reports = await listReports(db, 'all');
  expect(reports).toHaveLength(1);
  expect(reports[0]).toMatchObject({ title: 'Broken path', status: 'open' });
  expect(await getReport(db, reports[0].id)).toMatchObject({ ...attachments.location, photoName: 'draft.jpg' });
  expect(await getDraftSummary(db)).toBeNull();
});

test('releases the old photo when a draft photo is replaced', async () => {
  await migrateDatabase(db);
  await saveDraft(db, fields, attachments);
  await expect(saveDraft(db, fields, { photoName: 'replacement.jpg' }, await draftId()))
    .resolves.toBe('draft.jpg');
  await expect(publishDraft(db, await draftId(), { ...fields, title: 'Broken path' }, { photoName: 'final.jpg' }))
    .resolves.toBe('replacement.jpg');
  expect(await listReferencedPhotos(db)).toEqual([{ photoName: 'final.jpg' }]);
});
