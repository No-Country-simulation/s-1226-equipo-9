import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import multer from 'multer';
import type { ErrorRequestHandler, RequestHandler } from 'express';

import { AppError } from '../errors/AppError.js';
import {
  HEALTH_RECORDS_UPLOAD_DIR,
  cleanupUploadedMulterFile,
} from '../services/attachment-storage.service.js';

if (!fs.existsSync(HEALTH_RECORDS_UPLOAD_DIR)) {
  fs.mkdirSync(HEALTH_RECORDS_UPLOAD_DIR, { recursive: true });
}

const MIME_TO_EXTENSION: Record<string, string> = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, HEALTH_RECORDS_UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = MIME_TO_EXTENSION[file.mimetype];
    if (!ext) {
      cb(
        new AppError(
          400,
          'VALIDATION_ERROR',
          'Solo se permiten archivos PDF, JPG o PNG'
        ),
        ''
      );
      return;
    }

    const unique = `${Date.now()}-${randomUUID()}${ext}`;
    cb(null, unique);
  },
});

export const uploadHealthRecordAttachment = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!MIME_TO_EXTENSION[file.mimetype]) {
      return cb(
        new AppError(
          400,
          'VALIDATION_ERROR',
          'Solo se permiten archivos PDF, JPG o PNG'
        )
      );
    }
    cb(null, true);
  },
}).single('attachment');

export const normalizeMultipartBody: RequestHandler = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    for (const [key, value] of Object.entries(req.body)) {
      if (value === '' || value === 'null' || value === 'undefined') {
        delete req.body[key];
      }
    }
  }
  next();
};

export const cleanupFileOnError: ErrorRequestHandler = async (
  err,
  req,
  _res,
  next
) => {
  await cleanupUploadedMulterFile(req.file);
  next(err);
};

export { HEALTH_RECORDS_UPLOAD_DIR };
