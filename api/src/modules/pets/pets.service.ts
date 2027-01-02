import { prisma } from '../../config/database.js';
import {
  createResourceNotFoundError,
  isPrismaRecordNotFound,
} from '../../errors/resourceErrors.js';
import { uploadFile, deleteFile } from '../../services/cloudinary.service.js';
import {
  ensurePetOwnership,
  ensureUserOwnedResource,
} from '../../services/ownership.service.js';
import type { Prisma } from '../../generated/prisma/client.js';
import {
  createEmptyHealthBackground,
  type CreatePetInput,
  type HealthBackground,
  type UpdatePetInput,
} from './pets.types.js';

const toHealthBackgroundJson = (
  healthBackground: HealthBackground
): Prisma.InputJsonValue =>
  healthBackground as unknown as Prisma.InputJsonValue;

const normalizeHealthBackground = (value: unknown): HealthBackground => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return createEmptyHealthBackground();
  }

  const stored = value as Partial<Record<keyof HealthBackground, unknown>>;

  return {
    conditions: Array.isArray(stored.conditions)
      ? (stored.conditions as HealthBackground['conditions'])
      : [],
    allergies: Array.isArray(stored.allergies)
      ? (stored.allergies as string[])
      : [],
    currentMedications: Array.isArray(stored.currentMedications)
      ? (stored.currentMedications as HealthBackground['currentMedications'])
      : [],
  };
};

const normalizePet = <T extends { healthBackground?: unknown }>(pet: T) => ({
  ...pet,
  healthBackground: normalizeHealthBackground(pet.healthBackground),
});

export const createPet = async (userId: string, data: CreatePetInput) => {
  const { healthBackground: inputHealthBackground, ...petData } = data;
  const healthBackground =
    inputHealthBackground ?? createEmptyHealthBackground();

  const pet = await prisma.pet.create({
    data: {
      ...petData,
      healthBackground: toHealthBackgroundJson(healthBackground),
      userId,
    },
  });

  return normalizePet(pet);
};

export const getPetsByUser = async (userId: string) => {
  const pets = await prisma.pet.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

  return pets.map(normalizePet);
};

export const getPetById = async (petId: string, userId: string) => {
  const pet = await ensureUserOwnedResource(
    () =>
      prisma.pet.findFirst({
        where: {
          id: petId,
          userId,
        },
      }),
    'PET_NOT_FOUND'
  );

  return normalizePet(pet);
};

export const updatePet = async (
  petId: string,
  userId: string,
  data: UpdatePetInput
) => {
  await ensurePetOwnership(petId, userId);

  const { healthBackground, ...petData } = data;
  const updateData = {
    ...petData,
    ...(healthBackground !== undefined
      ? { healthBackground: toHealthBackgroundJson(healthBackground) }
      : {}),
  };

  try {
    const pet = await prisma.pet.update({
      where: { id: petId, userId },
      data: updateData,
    });

    return normalizePet(pet);
  } catch (error) {
    if (isPrismaRecordNotFound(error)) {
      throw createResourceNotFoundError('PET_NOT_FOUND');
    }
    throw error;
  }
};

const safeDeletePetPhoto = async (publicId: string | null): Promise<void> => {
  if (!publicId) return;

  try {
    await deleteFile(publicId, 'upload');
  } catch {
    console.error('Error deleting pet photo from Cloudinary');
  }
};

const safeDeleteHealthRecordAttachment = async (
  publicId: string | null
): Promise<void> => {
  if (!publicId) return;

  try {
    await deleteFile(publicId, 'authenticated');
  } catch {
    console.error('Error deleting attachment from Cloudinary');
  }
};

export const deletePet = async (petId: string, userId: string) => {
  const pet = await getPetById(petId, userId);

  const recordsWithAttachments = await prisma.healthRecord.findMany({
    where: {
      petId,
      pet: { userId },
      attachmentPublicId: { not: null },
    },
    select: { attachmentPublicId: true },
  });

  try {
    await prisma.pet.delete({
      where: { id: petId, userId },
    });
  } catch (error) {
    if (isPrismaRecordNotFound(error)) {
      throw createResourceNotFoundError('PET_NOT_FOUND');
    }
    throw error;
  }

  await Promise.all([
    safeDeletePetPhoto(pet.photoPublicId),
    ...recordsWithAttachments.map((record) =>
      safeDeleteHealthRecordAttachment(record.attachmentPublicId)
    ),
  ]);
};

export const uploadPetPhoto = async (
  petId: string,
  userId: string,
  buffer: Buffer
) => {
  const pet = await getPetById(petId, userId);

  const asset = await uploadFile(buffer, 'pets');

  let updatedPet;

  try {
    updatedPet = await prisma.pet.update({
      where: { id: petId, userId },
      data: {
        photoUrl: asset.url,
        photoPublicId: asset.publicId,
      },
    });
  } catch (error) {
    await safeDeletePetPhoto(asset.publicId);

    if (isPrismaRecordNotFound(error)) {
      throw createResourceNotFoundError('PET_NOT_FOUND');
    }

    throw error;
  }

  await safeDeletePetPhoto(pet.photoPublicId);

  return normalizePet(updatedPet);
};

export const deletePetPhoto = async (
  petId: string,
  userId: string
): Promise<void> => {
  const pet = await getPetById(petId, userId);

  try {
    await prisma.pet.update({
      where: { id: petId, userId },
      data: {
        photoUrl: null,
        photoPublicId: null,
      },
    });
  } catch (error) {
    if (isPrismaRecordNotFound(error)) {
      throw createResourceNotFoundError('PET_NOT_FOUND');
    }
    throw error;
  }

  await safeDeletePetPhoto(pet.photoPublicId);
};
