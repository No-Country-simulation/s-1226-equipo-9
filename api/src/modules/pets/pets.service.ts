import { prisma } from '../../config/database.js';
import {
  createResourceNotFoundError,
  isPrismaRecordNotFound,
} from '../../errors/resourceErrors.js';
import { safeDeleteAttachmentFile } from '../../services/attachment-storage.service.js';
import {
  ensurePetOwnership,
  ensureUserOwnedResource,
} from '../../services/ownership.service.js';

interface CreatePetInput {
  name: string;
  species: 'Perro' | 'Gato' | 'Otro';
  breed: string;
  ageInMonths: number;
  weight: number;
  photoUrl?: string | null;
}

interface UpdatePetInput {
  name?: string;
  species?: 'Perro' | 'Gato' | 'Otro';
  breed?: string;
  ageInMonths?: number;
  weight?: number;
  photoUrl?: string | null;
}

export const createPet = async (userId: string, data: CreatePetInput) => {
  return prisma.pet.create({
    data: {
      ...data,
      userId,
    },
  });
};

export const getPetsByUser = async (userId: string) => {
  return prisma.pet.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
};

export const getPetById = async (petId: string, userId: string) => {
  return ensureUserOwnedResource(
    () =>
      prisma.pet.findFirst({
        where: {
          id: petId,
          userId,
        },
      }),
    'PET_NOT_FOUND'
  );
};

export const updatePet = async (
  petId: string,
  userId: string,
  data: UpdatePetInput
) => {
  await ensurePetOwnership(petId, userId);

  try {
    return await prisma.pet.update({
      where: { id: petId, userId },
      data,
    });
  } catch (error) {
    if (isPrismaRecordNotFound(error)) {
      throw createResourceNotFoundError('PET_NOT_FOUND');
    }
    throw error;
  }
};

export const deletePet = async (petId: string, userId: string) => {
  await ensurePetOwnership(petId, userId);

  const recordsWithAttachments = await prisma.healthRecord.findMany({
    where: {
      petId,
      pet: { userId },
      attachmentUrl: { not: null },
    },
    select: { attachmentUrl: true },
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

  await Promise.all(
    recordsWithAttachments.map((record) =>
      safeDeleteAttachmentFile(record.attachmentUrl)
    )
  );
};
