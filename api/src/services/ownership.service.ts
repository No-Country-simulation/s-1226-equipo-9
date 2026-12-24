import { prisma } from '../config/database.js';
import {
  createResourceNotFoundError,
  type ResourceErrorKey,
} from '../errors/resourceErrors.js';

export type UserOwnedResourceErrorKey = Extract<
  ResourceErrorKey,
  | 'PET_NOT_FOUND'
  | 'HEALTH_RECORD_NOT_FOUND'
  | 'NUTRITION_PLAN_NOT_FOUND'
  | 'PROFESSIONAL_NOT_FOUND'
  | 'APPOINTMENT_NOT_FOUND'
>;

export type PetChildErrorKey = Extract<
  ResourceErrorKey,
  'HEALTH_RECORD_NOT_FOUND' | 'NUTRITION_PLAN_NOT_FOUND' | 'APPOINTMENT_NOT_FOUND'
>;

/**
 * Helper genérico para garantizar propiedad de un recurso sin revelar
 * si existe en la cuenta de otro usuario (siempre devuelve 404).
 *
 * Uso previsto para módulos futuros:
 * - `professionals`:
 *   `ensureUserOwnedResource(() => prisma.professional.findFirst({ where: { id, userId } }), 'PROFESSIONAL_NOT_FOUND')`
 * - `appointments`:
 *   validar `ensurePetOwnership(petId, userId)` y, si se envía `professionalId`,
 *   validar también `ensureProfessionalOwnership(professionalId, userId)`.
 *   Para consultar/editar/eliminar un turno, filtrar siempre por `userId` o `pet: { userId }`.
 */
export const ensureUserOwnedResource = async <T>(
  find: () => Promise<T | null>,
  errorKey: UserOwnedResourceErrorKey
): Promise<T> => {
  const resource = await find();
  if (!resource) {
    throw createResourceNotFoundError(errorKey);
  }
  return resource;
};

/**
 * Verifica que la mascota exista y pertenezca al usuario autenticado.
 * Ante mascota ajena o inexistente lanza siempre 404 PET_NOT_FOUND.
 */
export const ensurePetOwnership = async (
  petId: string,
  userId: string
): Promise<{ id: string }> =>
  ensureUserOwnedResource(
    () =>
      prisma.pet.findFirst({
        where: { id: petId, userId },
        select: { id: true },
      }),
    'PET_NOT_FOUND'
  );

/**
 * Verificación en 2 pasos para recursos hijos de una mascota:
 * 1. Si `petId` no existe o es ajeno -> 404 PET_NOT_FOUND.
 * 2. Si `petId` es propio pero el recurso hijo no existe o es ajeno -> 404 <CHILD>_NOT_FOUND.
 * En ningún caso revela si el recurso pertenece a otro usuario.
 */
export const ensurePetChildOwnership = async <T>(
  petId: string,
  userId: string,
  findChild: () => Promise<T | null>,
  childErrorKey: PetChildErrorKey
): Promise<T> => {
  await ensurePetOwnership(petId, userId);
  return ensureUserOwnedResource(findChild, childErrorKey);
};

export const ensureHealthRecordOwnership = async (
  petId: string,
  userId: string,
  recordId: string
) =>
  ensurePetChildOwnership(
    petId,
    userId,
    () =>
      prisma.healthRecord.findFirst({
        where: { id: recordId, petId, pet: { userId } },
      }),
    'HEALTH_RECORD_NOT_FOUND'
  );

export const ensureNutritionPlanOwnership = async (
  petId: string,
  userId: string,
  nutritionId: string
) =>
  ensurePetChildOwnership(
    petId,
    userId,
    () =>
      prisma.nutritionPlan.findFirst({
        where: { id: nutritionId, petId, pet: { userId } },
      }),
    'NUTRITION_PLAN_NOT_FOUND'
  );
