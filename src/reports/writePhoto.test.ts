import { expect, jest, test } from '@jest/globals';

import { writeWithPhoto } from './writePhoto';

test('removes the new file if saving the report fails', async () => {
  const files = {
    copy: jest.fn<(uri: string) => Promise<string>>().mockResolvedValue('new.jpg'),
    remove: jest.fn<(name: string) => void>(),
  };
  const error = new Error('Database is full');
  const write = jest.fn<(name?: string) => Promise<string | null>>().mockRejectedValue(error);

  await expect(writeWithPhoto(files, 'file:///camera.jpg', write)).rejects.toThrow(error);
  expect(files.copy).toHaveBeenCalledWith('file:///camera.jpg');
  expect(write).toHaveBeenCalledWith('new.jpg');
  expect(files.remove.mock.calls).toEqual([['new.jpg']]);
});

test('removes the previous photo after the database saves the replacement', async () => {
  const files = {
    copy: jest.fn<(uri: string) => Promise<string>>().mockResolvedValue('new.jpg'),
    remove: jest.fn<(name: string) => void>(),
  };
  await writeWithPhoto(files, 'file:///camera.jpg', async (name) => {
    expect(name).toBe('new.jpg');
    expect(files.remove).not.toHaveBeenCalled();
    return 'old.jpg';
  });

  expect(files.remove.mock.calls).toEqual([['old.jpg']]);
});
