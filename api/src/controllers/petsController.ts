import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../lib/httpError';
import { PrismaClient, HealthCategory } from '@prisma/client';

const prisma = new PrismaClient();

export const getHealthRecords = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = res.locals.user;
    const petId = req.params.petId;
    const category = req.query.category as HealthCategory;
    const appliedDate = req.query.appliedDate ? new Date(req.query.appliedDate as string) : undefined;
    const nextDueDate = req.query.nextDueDate ? new Date(req.query.nextDueDate as string) : undefined;

    const pet = await prisma.pet.findFirst({
      where: {
        id: petId,
        userId: user.id,
      },
    });

    if (!pet) {
      throw new HttpError(404, 'Pet not found');
    }

    const healthRecords = await prisma.healthRecord.findMany({
      where: {
        petId: petId,
        type: category || undefined,
        appliedDate: appliedDate ? appliedDate : undefined,
        nextDueDate: nextDueDate ? nextDueDate : undefined,
      },
      orderBy: {
        appliedDate: 'asc',
      },
    });

    res.status(200).json(healthRecords);
  } catch (error) {
    next(error);
  }
};
