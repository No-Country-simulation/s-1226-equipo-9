import { prisma } from '../../config/database.js';
import {
  createResourceNotFoundError,
  isPrismaRecordNotFound,
} from '../../errors/resourceErrors.js';
import { ensureUserOwnedResource } from '../../services/ownership.service.js';
import type {
  CreateProfessionalInput,
  UpdateProfessionalInput,
} from './professionals.types.js';

export const createProfessional = async (
  userId: string,
  data: CreateProfessionalInput
) => {
  return prisma.professional.create({
    data: {
      ...data,
      userId,
    },
  });
};

export const getProfessionalsByUser = async (userId: string) => {
  return prisma.professional.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
};

export const getProfessionalById = async (
  professionalId: string,
  userId: string
) => {
  return ensureUserOwnedResource(
    () =>
      prisma.professional.findFirst({
        where: {
          id: professionalId,
          userId,
        },
      }),
    'PROFESSIONAL_NOT_FOUND'
  );
};

export const updateProfessional = async (
  professionalId: string,
  userId: string,
  data: UpdateProfessionalInput
) => {
  try {
    return await prisma.professional.update({
      where: {
        id: professionalId,
        userId,
      },
      data,
    });
  } catch (error) {
    if (isPrismaRecordNotFound(error)) {
      throw createResourceNotFoundError('PROFESSIONAL_NOT_FOUND');
    }

    throw error;
  }
};

export const deleteProfessional = async (
  professionalId: string,
  userId: string
): Promise<void> => {
  try {
    await prisma.professional.delete({
      where: {
        id: professionalId,
        userId,
      },
    });
  } catch (error) {
    if (isPrismaRecordNotFound(error)) {
      throw createResourceNotFoundError('PROFESSIONAL_NOT_FOUND');
    }

    throw error;
  }
};
