import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import type { RequestHandler } from 'express';

import { AppError } from '../errors/AppError.js';

const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads', 'health-records');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.bin';
    const unique = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    cb(null, unique);
  },
});

export const uploadHealthRecordAttachment = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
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

export const HEALTH_RECORDS_UPLOAD_DIR = UPLOAD_DIR;