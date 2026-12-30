import { AppError } from './AppError.js';

export const RESOURCE_ERROR = {
  PET_NOT_FOUND: {
    code: 'PET_NOT_FOUND',
    message: 'Mascota no encontrada',
  },
  HEALTH_RECORD_NOT_FOUND: {
    code: 'HEALTH_RECORD_NOT_FOUND',
    message: 'Registro médico no encontrado',
  },
  NUTRITION_PLAN_NOT_FOUND: {
    code: 'NUTRITION_PLAN_NOT_FOUND',
    message: 'Plan nutricional no encontrado',
  },
  ATTACHMENT_NOT_FOUND: {
    code: 'ATTACHMENT_NOT_FOUND',
    message: 'Archivo adjunto no encontrado',
  },
  PROFESSIONAL_NOT_FOUND: {
    code: 'PROFESSIONAL_NOT_FOUND',
    message: 'Profesional no encontrado',
  },
  APPOINTMENT_NOT_FOUND: {
    code: 'APPOINTMENT_NOT_FOUND',
    message: 'Turno no encontrado',
  },
  NOTIFICATION_NOT_FOUND: {
    code: 'NOTIFICATION_NOT_FOUND',
    message: 'Notificación no encontrada',
  },
} as const;

export type ResourceErrorKey = keyof typeof RESOURCE_ERROR;

export const createResourceNotFoundError = (
  key: ResourceErrorKey
): AppError => {
  const { code, message } = RESOURCE_ERROR[key];
  return new AppError(404, code, message);
};

export const isPrismaRecordNotFound = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  (error as { code?: unknown }).code === 'P2025';
