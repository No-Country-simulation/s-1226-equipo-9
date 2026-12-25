import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../lib/httpError';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const deletePet = async (req: Request, res: Response, next: NextFunction) => {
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

    await prisma.pet.delete({
      where: {
        id: petId,
      },
    });

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
