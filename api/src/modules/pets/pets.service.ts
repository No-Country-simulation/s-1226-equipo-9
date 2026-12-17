import { prisma } from '../../config/database.js';
import { AppError } from '../../errors/AppError.js';

interface CreatePetInput {
  name: string;
  species: 'Perro' | 'Gato' | 'Otro';
  breed?: string;
  age?: number;
  birthDate?: Date;
  weight: number;
  photoUrl?: string;
}

interface UpdatePetInput {
  name?: string;
  species?: 'Perro' | 'Gato' | 'Otro';
  breed?: string | null;
  age?: number | null;
  birthDate?: Date | null;
  weight?: number;
  photoUrl?: string | null;
}

export const createPet = async (
  userId: string,
  data: CreatePetInput
) => {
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