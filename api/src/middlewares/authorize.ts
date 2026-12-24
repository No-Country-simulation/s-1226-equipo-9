import type { RequestHandler } from 'express';

import {
  createResourceNotFoundError,
  type ResourceErrorKey,
} from '../errors/resourceErrors.js';
import {
  ensureHealthRecordOwnership,
  ensurePetOwnership,
} from '../services/ownership.service.js';
import { requireAuthenticatedUserId } from './authenticate.js';

const getRequiredParam = (
  value: string | string[] | undefined,
  errorKey: ResourceErrorKey
): string => {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw createResourceNotFoundError(errorKey);
  }
  return value;
};

/**
 * Corta peticiones sobre mascotas ajenas o inexistentes antes de ejecutar
 * middlewares con efectos secundarios (por ejemplo, escritura de archivos con multer).
 */
export const requirePetAccess = (paramName = 'petId'): RequestHandler => {
  return async (req, _res, next) => {
    try {
      const userId = requireAuthenticatedUserId(req);
      const petId = getRequiredParam(req.params[paramName], 'PET_NOT_FOUND');

      await ensurePetOwnership(petId, userId);
      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Corta peticiones sobre registros médicos ajenos o inexistentes antes de
 * ejecutar multer u otros handlers.
 */
export const requireHealthRecordAccess = (
  petParamName = 'petId',
  recordParamName = 'recordId'
): RequestHandler => {
  return async (req, _res, next) => {
    try {
      const userId = requireAuthenticatedUserId(req);
      const petId = getRequiredParam(req.params[petParamName], 'PET_NOT_FOUND');
      const recordId = getRequiredParam(
        req.params[recordParamName],
        'HEALTH_RECORD_NOT_FOUND'
      );

      await ensureHealthRecordOwnership(petId, userId, recordId);
      next();
    } catch (error) {
      next(error);
    }
  };
};
