import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../lib/httpError';
import { PrismaClient, DietType } from '@prisma/client';

const prisma = new PrismaClient();

export const getNutritionPlans = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = res.locals.user;
    const petId = req.params.petId;

    const pet = await prisma.pet.findFirst({
      where: {
        id: petId,
        userId: user.id,
      },
    });

    if (!pet) {
      throw new HttpError(404, 'Pet not found');
    }

    const nutritionPlans = await prisma.nutritionPlan.findMany({
      where: {
        petId: petId,
      },
    });

    res.status(200).json(nutritionPlans);
  } catch (error) {
    next(error);
  }
};

export const updateNutritionPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = res.locals.user;
    const petId = req.params.petId;
    const planId = req.params.planId;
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

    const plan = await prisma.nutritionPlan.findFirst({
      where: {
        id: planId,
        petId: petId,
      },
    });

    if (!plan) {
      throw new HttpError(404, 'Nutrition plan not found');
    }

    const updatedPlan = await prisma.nutritionPlan.update({
      where: {
        id: planId,
      },
      data: {
        dietType: nutritionPlanData.dietType,
        foodDescription: nutritionPlanData.description,
        feedingTimes: nutritionPlanData.schedule,
        reminderActive: nutritionPlanData.reminderActive,
      },
    });

    res.status(200).json(updatedPlan);
  } catch (error) {
    next(error);
  }
};

export const deleteNutritionPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = res.locals.user;
    const petId = req.params.petId;
    const planId = req.params.planId;

    const pet = await prisma.pet.findFirst({
      where: {
        id: petId,
        userId: user.id,
      },
    });

    if (!pet) {
      throw new HttpError(404, 'Pet not found');
    }

    const plan = await prisma.nutritionPlan.findFirst({
      where: {
        id: planId,
        petId: petId,
      },
    });

    if (!plan) {
      throw new HttpError(404, 'Nutrition plan not found');
    }

    await prisma.nutritionPlan.delete({
      where: {
        id: planId,
      },
    });

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
