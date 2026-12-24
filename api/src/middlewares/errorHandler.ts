import type { ErrorRequestHandler, RequestHandler } from 'express';
import multer from 'multer';

import { AppError } from '../errors/AppError.js';
import { cleanupUploadedMulterFile } from '../services/attachment-storage.service.js';

interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

const buildErrorResponse = (
  code: string,
  message: string,
  details?: unknown
): ErrorResponse => {
  return {
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
  };
};

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json(buildErrorResponse('NOT_FOUND', 'Ruta no encontrada'));
};

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  // Express requires four arguments to recognize an error handler.
  void _next;

  if (req.file) {
    void cleanupUploadedMulterFile(req.file);
  }

  if (error instanceof AppError) {
    res
      .status(error.statusCode)
      .json(buildErrorResponse(error.code, error.message, error.details));
    return;
  }

  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      res
        .status(413)
        .json(
          buildErrorResponse(
            'FILE_TOO_LARGE',
            'El archivo supera el tamaño máximo permitido (10 MB)'
          )
        );
      return;
    }

    res
      .status(400)
      .json(
        buildErrorResponse(
          'VALIDATION_ERROR',
          'Error al procesar el archivo adjunto'
        )
      );
    return;
  }

  const isInvalidJson =
    error instanceof SyntaxError &&
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    (error as { status?: unknown }).status === 400;

  if (isInvalidJson) {
    res
      .status(400)
      .json(
        buildErrorResponse(
          'INVALID_JSON',
          'El cuerpo de la solicitud no es un JSON válido'
        )
      );
    return;
  }

  console.error('Unhandled error:', error);

  res
    .status(500)
    .json(buildErrorResponse('INTERNAL_ERROR', 'Error interno del servidor'));
};
