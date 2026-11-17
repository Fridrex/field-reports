import { randomUUID } from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';
import type { SQLiteDatabase } from 'expo-sqlite';

function photosDirectory() {
  return new Directory(Paths.document, 'report-photos');
}

export function storedPhotoUri(name: string) {
  return new File(photosDirectory(), name).uri;
}

function removePhoto(name: string) {
  try {
    const file = new File(photosDirectory(), name);
    if (file.exists) file.delete();
  } catch (error) {
    console.warn('Could not remove a report photo.', error);
  }
}

async function copyPhoto(uri: string) {
  const directory = photosDirectory();
  directory.create({ idempotent: true, intermediates: true });
  const name = `${randomUUID()}.jpg`;
  try {
    await new File(uri).copy(new File(directory, name));
    return name;
  } catch (error) {
    removePhoto(name);
    throw error;
  }
}

export const photoFiles = { copy: copyPhoto, remove: removePhoto };

export async function cleanUnusedPhotos(db: SQLiteDatabase) {
  try {
    const directory = photosDirectory();
    if (!directory.exists) return;
    const reports = await db.getAllAsync<{ photoName: string }>(
      'SELECT photoName FROM reports WHERE photoName IS NOT NULL',
    );
    const used = new Set(reports.map(({ photoName }) => photoName));
    for (const file of directory.list()) {
      if (file instanceof File && !used.has(file.name)) removePhoto(file.name);
    }
  } catch (error) {
    console.warn('Could not check for unused report photos.', error);
  }
}
