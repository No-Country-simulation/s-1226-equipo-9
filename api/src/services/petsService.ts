import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createPet = async (petData: any) => {
  return await prisma.pet.create({
    data: petData,
  });
};

export const updatePet = async (petId: string, petData: any) => {
  return await prisma.pet.update({
    where: {
      id: petId,
    },
    data: petData,
  });
};

export const deletePet = async (petId: string) => {
  return await prisma.pet.delete({
    where: {
      id: petId,
    },
  });
};

