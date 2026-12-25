import type { ErrorRequestHandler, RequestHandler } from 'express';
import { MulterError } from 'multer';

import { AppError } from '../errors/AppError.js';
import { env } from '../config/env.js';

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

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (
    error instanceof AppError &&
    error.statusCode >= 400 &&
    error.statusCode < 500
  ) {
    res
      .status(error.statusCode)
      .json(buildErrorResponse(error.code, error.message, error.details));

    return;
  }

  if (error instanceof MulterError) {
    const limitExceeded = [
      'LIMIT_FILE_SIZE',
      'LIMIT_FIELD_VALUE',
      'LIMIT_FILE_COUNT',
      'LIMIT_FIELD_COUNT',
      'LIMIT_PART_COUNT',
    ].includes(error.code);

    res
      .status(limitExceeded ? 413 : 400)
      .json(
        buildErrorResponse(
          limitExceeded ? 'PAYLOAD_TOO_LARGE' : 'INVALID_UPLOAD',
          limitExceeded
            ? 'La solicitud excede el tamaño permitido'
            : 'Archivo o campo inválido'
        )
      );

    return;
  }

  if (error?.type === 'entity.parse.failed') {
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

  if (error?.type === 'entity.too.large') {
    res
      .status(413)
      .json(
        buildErrorResponse(
          'PAYLOAD_TOO_LARGE',
          'La solicitud excede el tamaño permitido'
        )
      );

    return;
  }

  if (
    error?.type === 'encoding.unsupported' ||
    error?.type === 'charset.unsupported'
  ) {
    res
      .status(415)
      .json(
        buildErrorResponse(
          'UNSUPPORTED_MEDIA_TYPE',
          'Formato o codificación no admitidos'
        )
      );

    return;
  }

  if (env.isProduction) {
    console.error('Unhandled API error');
  } else {
    console.error('Unhandled API error:', error?.name);
  }

  res
    .status(500)
    .json(buildErrorResponse('INTERNAL_ERROR', 'Error interno del servidor'));
};
