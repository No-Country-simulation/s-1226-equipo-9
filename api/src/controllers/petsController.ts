import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../lib/httpError';
import { PrismaClient, Pet } from '@prisma/client';

const prisma = new PrismaClient();

export const createPet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, species, breed, age, weight, photoUrl } = req.body;
    const userId = res.locals.user.id;

    const newPet: Pet = await prisma.pet.create({
      data: {
        name: name,
        species: species,
        breed: breed,
        age: age,
        weight: weight,
        photoUrl: photoUrl,
        userId: userId,
      },
    });

    res.status(201).json(newPet);
  } catch (error) {
    next(error);
  }
};

export const updatePet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const petId = req.params.id;
    const { name, species, breed, age, weight, photoUrl } = req.body;

    const updatedPet = await prisma.pet.update({
      where: {
        id: petId,
      },
      data: {
        name: name,
        species: species,
        breed: breed,
        age: age,
        weight: weight,
        photoUrl: photoUrl,
      },
    });

    res.status(200).json(updatedPet);
  } catch (error) {
    next(error);
  }
};

export const deletePet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const petId = req.params.id;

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

export const getMyPets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = res.locals.user.id;

    const pets = await prisma.pet.findMany({
      where: {
        userId: userId,
      },
    });

    res.status(200).json(pets);
  } catch (error) {
    next(error);
  }
};


const _npc = new (require('@prisma/client').PrismaClient)();

export const getNutritionPlans = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pet = await _npc.pet.findFirst({ where: { id: req.params.petId, userId: (req as any).user?.id ?? '' } as any });
    if (!pet) return next(new HttpError(404, 'Pet not found'));
    res.json(await _npc.nutritionPlan.findMany({ where: { petId: pet.id } as any }));
  } catch (e) { next(e); }
};

export const updateNutritionPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const found = await _npc.nutritionPlan.findUnique({ where: { id: req.params.planId } as any });
    if (!found) return next(new HttpError(404, 'Plan not found'));
    res.json(await _npc.nutritionPlan.update({ where: { id: req.params.planId } as any, data: req.body as any }));
  } catch (e) { next(e); }
};

export const deleteNutritionPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const found = await _npc.nutritionPlan.findUnique({ where: { id: req.params.planId } as any });
    if (!found) return next(new HttpError(404, 'Plan not found'));
    await _npc.nutritionPlan.delete({ where: { id: req.params.planId } as any });
    res.status(204).send();
  } catch (e) { next(e); }
};
