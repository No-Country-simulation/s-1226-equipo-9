import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../lib/httpError';
import { PrismaClient, Pet } from '@prisma/client';

const prisma = new PrismaClient();

export const getPet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const petId = req.params.id;
    const pet = await prisma.pet.findUnique({
      where: {
        id: petId,
      },
    });
    if (!pet) {
      throw new HttpError(404, 'Pet not found');
    }
    res.json(pet);
  } catch (error) {
    next(error);
  }
};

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
    res.json(updatedPet);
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

export const getPetHealthRecords = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const petId = req.params.id;
    const records = await prisma.healthRecord.findMany({
      where: {
        petId: petId,
      },
    });
    res.json(records);
  } catch (error) {
    next(error);
  }
};

export const createPetHealthRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const petId = req.params.id;
    const { type, title, visitReason, dosage, appliedDate, nextDueDate, notes, attachmentUrl } = req.body;
    const newRecord = await prisma.healthRecord.create({
      data: {
        type: type,
        title: title,
        visitReason: visitReason,
        dosage: dosage,
        appliedDate: appliedDate,
        nextDueDate: nextDueDate,
        notes: notes,
        attachmentUrl: attachmentUrl,
        petId: petId,
      },
    });
    res.status(201).json(newRecord);
  } catch (error) {
    next(error);
  }
};

export const updatePetHealthRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const petId = req.params.id;
    const recordId = req.params.recordId;
    const { type, title, visitReason, dosage, appliedDate, nextDueDate, notes, attachmentUrl } = req.body;
    const updatedRecord = await prisma.healthRecord.update({
      where: {
        id: recordId,
      },
      data: {
        type: type,
        title: title,
        visitReason: visitReason,
        dosage: dosage,
        appliedDate: appliedDate,
        nextDueDate: nextDueDate,
        notes: notes,
        attachmentUrl: attachmentUrl,
      },
    });
    res.json(updatedRecord);
  } catch (error) {
    next(error);
  }
};

export const deletePetHealthRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const petId = req.params.id;
    const recordId = req.params.recordId;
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

export const getPetNutritionPlans = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const petId = req.params.id;
    const plans = await prisma.nutritionPlan.findMany({
      where: {
        petId: petId,
      },
    });
    res.json(plans);
  } catch (error) {
    next(error);
  }
};

export const createPetNutritionPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const petId = req.params.id;
    const { dietType, foodDescription, feedingTimes } = req.body;
    const newPlan = await prisma.nutritionPlan.create({
      data: {
        dietType: dietType,
        foodDescription: foodDescription,
        feedingTimes: feedingTimes,
        petId: petId,
      },
    });
    res.status(201).json(newPlan);
  } catch (error) {
    next(error);
  }
};

export const updatePetNutritionPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const petId = req.params.id;
    const planId = req.params.planId;
    const { dietType, foodDescription, feedingTimes } = req.body;
    const plan = await prisma.nutritionPlan.update({
      where: {
        id: planId,
      },
      data: {
        dietType: dietType,
        foodDescription: foodDescription,
        feedingTimes: feedingTimes,
      },
    });
    res.json(plan);
  } catch (error) {
    next(error);
  }
};

export const deletePetNutritionPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const petId = req.params.id;
    const planId = req.params.planId;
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


