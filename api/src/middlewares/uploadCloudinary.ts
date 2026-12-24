import multer from 'multer';
import { fileTypeFromBuffer } from 'file-type';
import type { RequestHandler } from 'express';

import { AppError } from '../errors/AppError.js';

const storage = multer.memoryStorage();

const IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const DOCUMENT_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
]);

const createUpload = (
  fieldName: string,
  allowedTypes: Set<string>,
  maxFileSize: number
) => {
  return multer({
    storage,
    limits: {
      fileSize: maxFileSize,
      files: 1,
      fields: 20,
      parts: 21,
    },
    fileFilter: (_req, file, callback) => {
      if (!allowedTypes.has(file.mimetype)) {
        return callback(
          new AppError(
            400,
            'INVALID_FILE_TYPE',
            'Formato de archivo no permitido'
          )
        );
      }

      callback(null, true);
    },
  }).single(fieldName);
};

const validateFileContent = (
  allowedTypes: Set<string>
): RequestHandler => {
  return async (req, _res, next) => {
    if (!req.file) {
      next();
      return;
    }

    try {
      const detectedType = await fileTypeFromBuffer(
        req.file.buffer
      );

      if (
        !detectedType ||
        !allowedTypes.has(detectedType.mime) ||
        detectedType.mime !== req.file.mimetype
      ) {
        next(
          new AppError(
            400,
            'INVALID_FILE_CONTENT',
            'El contenido del archivo no es válido'
          )
        );
        return;
      }

      next();
    } catch {
      next(
        new AppError(
          400,
          'INVALID_FILE_CONTENT',
          'No se pudo validar el archivo'
        )
      );
    }
  };
};

export const uploadPetPhoto = createUpload(
  'photo',
  IMAGE_TYPES,
  5 * 1024 * 1024
);

export const validatePetPhoto =
  validateFileContent(IMAGE_TYPES);

export const uploadMedicalAttachment = createUpload(
  'attachment',
  DOCUMENT_TYPES,
  10 * 1024 * 1024
);

export const validateMedicalAttachment =
  validateFileContent(DOCUMENT_TYPES);