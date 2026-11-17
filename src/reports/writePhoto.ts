type PhotoFiles = {
  copy: (uri: string) => Promise<string>;
  remove: (name: string) => void;
};

export async function writeWithPhoto(
  files: PhotoFiles,
  uri: string | undefined,
  write: (name?: string) => Promise<string | null>,
) {
  const name = uri ? await files.copy(uri) : undefined;
  let previous: string | null;
  try {
    previous = await write(name);
  } catch (error) {
    if (name) files.remove(name);
    throw error;
  }
  if (previous) files.remove(previous);
}
