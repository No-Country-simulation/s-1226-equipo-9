import fs from 'node:fs/promises';
import path from 'node:path';

export const LOCAL_ATTACHMENT_PREFIX = '/uploads/health-records/';

export const HEALTH_RECORDS_UPLOAD_DIR = path.resolve(
  process.cwd(),
  'uploads',
  'health-records'
);

const SAFE_FILENAME_PATTERN = /^[a-zA-Z0-9._-]+$/;

const EXTENSION_TO_MIME: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
};

export const isManagedLocalAttachmentUrl = (
  value: string | null | undefined
): value is string => {
  if (!value || !value.startsWith(LOCAL_ATTACHMENT_PREFIX)) {
    return false;
  }

  const fileName = value.slice(LOCAL_ATTACHMENT_PREFIX.length);
  if (
    !fileName ||
    fileName === '.' ||
    fileName === '..' ||
    fileName.includes('..') ||
    !SAFE_FILENAME_PATTERN.test(fileName)
  ) {
    return false;
  }

  return true;
};

export const getSafeMimeTypeForFilename = (filePath: string): string => {
  const ext = path.extname(filePath).toLowerCase();
  return EXTENSION_TO_MIME[ext] ?? 'application/octet-stream';
};

export const resolveSafeLocalAttachmentPath = async (
  attachmentUrl: string | null | undefined
): Promise<string | null> => {
  if (!isManagedLocalAttachmentUrl(attachmentUrl)) {
    return null;
  }

  const fileName = attachmentUrl.slice(LOCAL_ATTACHMENT_PREFIX.length);
  const baseDir = path.resolve(HEALTH_RECORDS_UPLOAD_DIR);
  const candidatePath = path.resolve(baseDir, fileName);

  if (!candidatePath.startsWith(`${baseDir}${path.sep}`)) {
    return null;
  }

  try {
    const [realBaseDir, realCandidatePath] = await Promise.all([
      fs.realpath(baseDir),
      fs.realpath(candidatePath),
    ]);

    if (!realCandidatePath.startsWith(`${realBaseDir}${path.sep}`)) {
      return null;
    }

    return realCandidatePath;
  } catch {
    return null;
  }
};

export const safeDeleteAttachmentFile = async (
  attachmentUrl: string | null | undefined
): Promise<void> => {
  const resolvedPath = await resolveSafeLocalAttachmentPath(attachmentUrl);
  if (!resolvedPath) {
    return;
  }

  try {
    await fs.unlink(resolvedPath);
  } catch {
    // Archivo inexistente o sin permisos: no bloquear la operación
  }
};

export const cleanupUploadedMulterFile = async (
  file?: Express.Multer.File
): Promise<void> => {
  if (!file?.path) {
    return;
  }

  try {
    const baseDir = path.resolve(HEALTH_RECORDS_UPLOAD_DIR);
    const candidatePath = path.resolve(file.path);

    if (!candidatePath.startsWith(`${baseDir}${path.sep}`)) {
      return;
    }

    await fs.unlink(candidatePath);
  } catch {
    // Archivo ya eliminado o inexistente
  }
};
