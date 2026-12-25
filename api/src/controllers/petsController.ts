import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../lib/httpError';
import { PrismaClient, DietType } from '@prisma/client';

const prisma = new PrismaClient();

export const createNutritionPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = res.locals.user;
    const petId = req.params.petId;
    const nutritionPlanData = req.body;

    const pet = await prisma.pet.findFirst({
      where: {
        id: petId,
        userId: user.id,
      },
    });

    if (!pet) {
      throw new HttpError(404, 'Pet not found');
    }

    const nutritionPlan = await prisma.nutritionPlan.create({
      data: {
        dietType: nutritionPlanData.dietType,
        foodDescription: nutritionPlanData.description,
        feedingTimes: nutritionPlanData.schedule,
        reminderActive: nutritionPlanData.reminderActive,
        petId: petId,
      },
    });

    res.status(201).json(nutritionPlan);
  } catch (error) {
    next(error);
  }
};
