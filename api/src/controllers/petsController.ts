import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../lib/httpError';
import { PrismaClient, PetWhereInput } from '@prisma/client';

const prisma = new PrismaClient();

export const getPets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = res.locals.user;
    const pets = await prisma.pet.findMany({
      where: {
        userId: user.id,
      },
    });
    res.status(200).json(pets);
  } catch (error) {
    next(error);
  }
};

export const getPetById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = res.locals.user;
    const petId = req.params.id;
    const pet = await prisma.pet.findFirst({
      where: {
        id: petId,
        userId: user.id,
      },
    });
    if (!pet) {
      throw new HttpError(404, 'Pet not found');
    }
    res.status(200).json(pet);
  } catch (error) {
    next(error);
  }
};
