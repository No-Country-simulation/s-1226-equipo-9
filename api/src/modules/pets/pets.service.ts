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

  return updatedPet;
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
