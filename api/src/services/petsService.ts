import { PrismaClient } from '@prisma/client';
import prisma from '../lib/prisma';

const getPets = async (ownerId: string) => {
  return prisma.pet.findMany({
    where: {
      ownerId,
    },
  });
};

const createPet = async (data: Prisma.PetCreateInput) => {
  return prisma.pet.create({
    data,
  });
};

const updatePet = async (id: string, data: Prisma.PetUpdateInput) => {
  return prisma.pet.update({
    where: {
      id,
    },
    data,
  });
};

const deletePet = async (id: string) => {
  return prisma.pet.delete({
    where: {
      id,
    },
  });
};

export { getPets, createPet, updatePet, deletePet };
