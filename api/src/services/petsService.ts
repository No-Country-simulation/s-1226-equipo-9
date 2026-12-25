import { PrismaClient, PetWhereInput } from '@prisma/client';
import prisma from '../lib/prisma';

export const getPets = async (userId: string): Promise<Pet[]> => {
  return prisma.pet.findMany({
    where: {
      userId: userId,
    },
  });
};

export const getPetById = async (userId: string, petId: string): Promise<Pet | null> => {
  return prisma.pet.findFirst({
    where: {
      id: petId,
      userId: userId,
    },
  });
};
