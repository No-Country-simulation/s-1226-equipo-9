import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../lib/httpError';
import { PrismaClient, HealthCategory } from '@prisma/client';

const prisma = new PrismaClient();

export const updateHealthRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = res.locals.user;
    const petId = req.params.petId;
    const recordId = req.params.recordId;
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

    const record = await prisma.healthRecord.findFirst({
      where: {
        id: recordId,
        petId: petId,
      },
    });

    if (!record) {
      throw new HttpError(404, 'Health record not found');
    }

    const updatedHealthRecord = await prisma.healthRecord.update({
      where: {
        id: recordId,
      },
      data: {
        type: healthRecordData.type,
        title: healthRecordData.title,
        visitReason: healthRecordData.visitReason,
        dosage: healthRecordData.dosage,
        appliedDate: healthRecordData.appliedDate,
        nextDueDate: healthRecordData.nextDueDate,
        notes: healthRecordData.notes,
      },
    });

    res.status(200).json(updatedHealthRecord);
  } catch (error) {
    next(error);
  }
};

export const deleteHealthRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = res.locals.user;
    const petId = req.params.petId;
    const recordId = req.params.recordId;

    const pet = await prisma.pet.findFirst({
      where: {
        id: petId,
        userId: user.id,
      },
    });

    if (!pet) {
      throw new HttpError(404, 'Pet not found');
    }

    const record = await prisma.healthRecord.findFirst({
      where: {
        id: recordId,
        petId: petId,
      },
    });

    if (!record) {
      throw new HttpError(404, 'Health record not found');
    }

    await prisma.healthRecord.delete({
      where: {
        id: recordId,
      },
    });

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
