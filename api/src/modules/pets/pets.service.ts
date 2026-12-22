import { prisma } from '../../config/database.js';
import { AppError } from '../../errors/AppError.js';
import { uploadFile, deleteFile } from '../../services/cloudinary.service.js';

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
  const pet = await prisma.pet.findFirst({
    where: {
      id: petId,
      userId,
    },
  });

  if (!pet) {
    throw new AppError(404, 'PET_NOT_FOUND', 'Mascota no encontrada');
  }

  return pet;
};

export const updatePet = async (
  petId: string,
  userId: string,
  data: UpdatePetInput
) => {
  await getPetById(petId, userId);

  return prisma.pet.update({
    where: { id: petId },
    data,
  });
};

export const deletePet = async (petId: string, userId: string) => {
  await getPetById(petId, userId);

  await prisma.pet.delete({
    where: { id: petId },
  });
};

const safeDeletePetPhoto = async (publicId: string | null): Promise<void> => {
  if (!publicId) return;

  try {
    await deleteFile(publicId, 'upload');
  } catch {
    console.error('Error deleting pet photo from Cloudinary');
  }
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
      where: { id: petId },
      data: {
        photoUrl: asset.url,
        photoPublicId: asset.publicId,
      },
    });
  } catch (error) {
    await safeDeletePetPhoto(asset.publicId);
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

  await prisma.pet.update({
    where: { id: petId },
    data: {
      photoUrl: null,
      photoPublicId: null,
    },
  });

  await safeDeletePetPhoto(pet.photoPublicId);
};
