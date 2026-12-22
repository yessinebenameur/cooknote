import RNFS from 'react-native-fs';

const PHOTOS_DIR_NAME = 'cooknote_photos';
const QR_PREFIX = 'cooknote://recipe/';

function getFileExtension(uri: string): string {
  const cleanUri = uri.split('?')[0] ?? uri;
  const lastDot = cleanUri.lastIndexOf('.');
  if (lastDot === -1) {
    return 'jpg';
  }
  const ext = cleanUri.slice(lastDot + 1).toLowerCase();
  if (ext === 'png' || ext === 'webp' || ext === 'jpeg' || ext === 'jpg') {
    return ext === 'jpeg' ? 'jpg' : ext;
  }
  return 'jpg';
}

function normalizeSourcePath(uri: string): string {
  if (uri.startsWith('file://')) {
    return uri.slice('file://'.length);
  }
  return uri;
}

export async function savePhotoPermanently(tempUri: string): Promise<string> {
  const trimmed = tempUri.trim();
  if (trimmed.length === 0) {
    throw new Error('URI de photo invalide.');
  }

  const photosDir = `${RNFS.DocumentDirectoryPath}/${PHOTOS_DIR_NAME}`;
  const dirExists = await RNFS.exists(photosDir);
  if (!dirExists) {
    await RNFS.mkdir(photosDir);
  }

  const ext = getFileExtension(trimmed);
  const fileName = `photo_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext}`;
  const destinationPath = `${photosDir}/${fileName}`;
  const sourcePath = normalizeSourcePath(trimmed);

  await RNFS.copyFile(sourcePath, destinationPath);
  return `file://${destinationPath}`;
}

export function parseCookNoteQrValue(rawValue: string): string | null {
  const trimmed = rawValue.trim();
  if (!trimmed.startsWith(QR_PREFIX)) {
    return null;
  }

  const recipeId = trimmed.slice(QR_PREFIX.length).trim();
  if (recipeId.length === 0 || recipeId.includes('/')) {
    return null;
  }

  return recipeId;
}
