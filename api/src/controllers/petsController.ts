import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../lib/httpError';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createHealthRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = res.locals.user;
    const petId = req.params.petId;
    const healthRecordData = req.body;

    const pet = await prisma.pet.findFirst({
      where: {
        id: petId,
        userId: user.id,
      },
    });

    if (!pet) {
      throw new HttpError(404, 'Pet not found');
    }

    const createdHealthRecord = await prisma.healthRecord.create({
      data: {
        type: healthRecordData.type,
        title: healthRecordData.title,
        visitReason: healthRecordData.visitReason,
        dosage: healthRecordData.dosage,
        appliedDate: healthRecordData.appliedDate,
        nextDueDate: healthRecordData.nextDueDate,
        notes: healthRecordData.notes,
        petId: petId,
      },
    });

    res.status(201).json(createdHealthRecord);
  } catch (error) {
    next(error);
  }
};
