import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../lib/httpError';
import prisma from '../lib/prisma';

const SPECIES = ['DOG', 'CAT', 'OTHER'];
const HEALTH_CATEGORIES = ['VACCINE', 'DEWORMING', 'VET_VISIT'];
const DIET_TYPES = ['BALANCED', 'SOFT', 'LOW_CARB', 'SUPPLEMENT', 'OTHER'];

const getUserId = (res: Response): string => {
  const user = res.locals.user;
  if (!user || !user.id) {
    throw new HttpError(401, 'Unauthorized');
  }
  return user.id;
};

const ownedPet = async (petId: string, res: Response) => {
  const pet = await prisma.pet.findFirst({ where: { id: petId, userId: getUserId(res) } });
  if (!pet) {
    throw new HttpError(404, 'Pet not found');
  }
  return pet;
};

const isIsoDate = (v: unknown): v is string =>
  typeof v === 'string' && !Number.isNaN(new Date(v).getTime());

const parseFeedingTimes = (raw: unknown): string[] => {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new HttpError(400, 'schedule must be a non-empty array of HH:mm');
  }
  return raw.map(t => {
    if (typeof t !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(t)) {
      throw new HttpError(400, 'Invalid feeding time, expected HH:mm');
    }
    return t;
  });
};

export const getPets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pets = await prisma.pet.findMany({ where: { userId: getUserId(res) } });
    res.status(200).json(pets);
  } catch (error) {
    next(error);
  }
};

export const getPetById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pet = await ownedPet(req.params.id, res);
    res.status(200).json(pet);
  } catch (error) {
    next(error);
  }
};

export const updatePet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pet = await ownedPet(req.params.id, res);
    const b: any = req.body || {};
    const data: any = {};
    if (b.name !== undefined) {
      if (typeof b.name !== 'string' || !b.name.trim()) {
        throw new HttpError(400, 'name must be a non-empty string');
      }
      data.name = b.name.trim();
    }
    if (b.species !== undefined) {
      if (!SPECIES.includes(b.species)) {
        throw new HttpError(400, 'Invalid species');
      }
      data.species = b.species;
    }
    for (const f of ['breed', 'photoUrl']) {
      if (b[f] !== undefined && b[f] !== null && typeof b[f] !== 'string') {
        throw new HttpError(400, f + ' must be a string');
      }
      data[f] = b[f];
    }
    for (const f of ['age', 'weight']) {
      if (b[f] !== undefined) {
        const n = Number(b[f]);
        if (Number.isNaN(n)) {
          throw new HttpError(400, f + ' must be a number');
        }
        data[f] = n;
      }
    }
    const updated = await prisma.pet.update({ where: { id: pet.id }, data });
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

export const deletePet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pet = await ownedPet(req.params.id, res);
    await prisma.healthRecord.deleteMany({ where: { petId: pet.id } });
    await prisma.nutritionPlan.deleteMany({ where: { petId: pet.id } });
    await prisma.pet.delete({ where: { id: pet.id } });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const createHealthRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pet = await ownedPet(req.params.petId, res);
    const b: any = req.body || {};
    if (!HEALTH_CATEGORIES.includes(b.type)) {
      throw new HttpError(400, 'Invalid type');
    }
    if (typeof b.title !== 'string' || !b.title.trim()) {
      throw new HttpError(400, 'title is required');
    }
    if (!isIsoDate(b.appliedDate)) {
      throw new HttpError(400, 'appliedDate must be a valid date');
    }
    if (b.type === 'VET_VISIT' && (!b.visitReason || !HEALTH_CATEGORIES.includes(b.visitReason))) {
      throw new HttpError(400, 'visitReason is required for VET_VISIT');
    }
    const due = b.nextDueDate !== undefined ? b.nextDueDate : b.nextDate;
    if (due !== undefined && due !== null && !isIsoDate(due)) {
      throw new HttpError(400, 'nextDate must be a valid date');
    }
    const created = await prisma.healthRecord.create({
      data: {
        type: b.type,
        title: b.title.trim(),
        visitReason: b.type === 'VET_VISIT' ? b.visitReason : null,
        dosage: b.dosage !== undefined ? b.dosage : null,
        appliedDate: new Date(b.appliedDate),
        nextDueDate: due ? new Date(due) : null,
        notes: b.notes !== undefined ? b.notes : null,
        attachmentUrl: b.fileUrl !== undefined ? b.fileUrl : null,
        petId: pet.id,
      },
    });
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
};

export const getHealthRecords = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pet = await ownedPet(req.params.petId, res);
    const where: any = { petId: pet.id };
    const q: any = req.query;
    if (q.category) {
      if (!HEALTH_CATEGORIES.includes(String(q.category))) {
        throw new HttpError(400, 'Invalid category');
      }
      where.type = String(q.category);
    }
    if (q.date) {
      where.appliedDate = new Date(String(q.date));
    }
    if (q.nextDate) {
      where.nextDueDate = { gte: new Date(String(q.nextDate)) };
    }
    const records = await prisma.healthRecord.findMany({ where, orderBy: { appliedDate: 'asc' } });
    res.status(200).json(records);
  } catch (error) {
    next(error);
  }
};

export const updateHealthRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pet = await ownedPet(req.params.petId, res);
    const existing = await prisma.healthRecord.findFirst({
      where: { id: req.params.recordId, petId: pet.id },
    });
    if (!existing) {
      throw new HttpError(404, 'Record not found');
    }
    const b: any = req.body || {};
    const data: any = {};
    if (b.type !== undefined) {
      if (!HEALTH_CATEGORIES.includes(b.type)) {
        throw new HttpError(400, 'Invalid type');
      }
      data.type = b.type;
    }
    if (b.title !== undefined) {
      if (typeof b.title !== 'string' || !b.title.trim()) {
        throw new HttpError(400, 'title must be a non-empty string');
      }
      data.title = b.title.trim();
    }
    if (b.visitReason !== undefined) {
      if (b.visitReason !== null && !HEALTH_CATEGORIES.includes(b.visitReason)) {
        throw new HttpError(400, 'Invalid visitReason');
      }
      data.visitReason = b.visitReason;
    }
    if (b.dosage !== undefined) {
      data.dosage = b.dosage;
    }
    if (b.appliedDate !== undefined) {
      if (!isIsoDate(b.appliedDate)) {
        throw new HttpError(400, 'appliedDate must be a valid date');
      }
      data.appliedDate = new Date(b.appliedDate);
    }
    const due = b.nextDueDate !== undefined ? b.nextDueDate : b.nextDate;
    if (due !== undefined) {
      if (due === null) {
        data.nextDueDate = null;
      } else if (!isIsoDate(due)) {
        throw new HttpError(400, 'nextDate must be a valid date');
      } else {
        data.nextDueDate = new Date(due);
      }
    }
    if (b.notes !== undefined) {
      data.notes = b.notes;
    }
    if (b.fileUrl !== undefined || b.attachmentUrl !== undefined) {
      data.attachmentUrl = b.fileUrl !== undefined ? b.fileUrl : b.attachmentUrl;
    }
    const updated = await prisma.healthRecord.update({ where: { id: existing.id }, data });
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteHealthRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pet = await ownedPet(req.params.petId, res);
    const existing = await prisma.healthRecord.findFirst({
      where: { id: req.params.recordId, petId: pet.id },
    });
    if (!existing) {
      throw new HttpError(404, 'Record not found');
    }
    await prisma.healthRecord.delete({ where: { id: existing.id } });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const createNutritionPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pet = await ownedPet(req.params.petId, res);
    const b: any = req.body || {};
    if (!DIET_TYPES.includes(b.dietType)) {
      throw new HttpError(400, 'Invalid dietType');
    }
    if (typeof b.description !== 'string' || !b.description.trim()) {
      throw new HttpError(400, 'description is required');
    }
    const created = await prisma.nutritionPlan.create({
      data: {
        dietType: b.dietType,
        foodDescription: b.description.trim(),
        feedingTimes: parseFeedingTimes(b.schedule !== undefined ? b.schedule : b.feedingTimes),
        petId: pet.id,
      },
    });
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
};

export const getNutritionPlans = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pet = await ownedPet(req.params.petId, res);
    const plans = await prisma.nutritionPlan.findMany({ where: { petId: pet.id } });
    res.status(200).json(plans);
  } catch (error) {
    next(error);
  }
};

export const updateNutritionPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pet = await ownedPet(req.params.petId, res);
    const existing = await prisma.nutritionPlan.findFirst({
      where: { id: req.params.planId, petId: pet.id },
    });
    if (!existing) {
      throw new HttpError(404, 'Plan not found');
    }
    const b: any = req.body || {};
    const data: any = {};
    if (b.dietType !== undefined) {
      if (!DIET_TYPES.includes(b.dietType)) {
        throw new HttpError(400, 'Invalid dietType');
      }
      data.dietType = b.dietType;
    }
    if (b.description !== undefined) {
      if (typeof b.description !== 'string' || !b.description.trim()) {
        throw new HttpError(400, 'description must be a non-empty string');
      }
      data.foodDescription = b.description.trim();
    }
    if (b.schedule !== undefined || b.feedingTimes !== undefined) {
      data.feedingTimes = parseFeedingTimes(b.schedule !== undefined ? b.schedule : b.feedingTimes);
    }
    const updated = await prisma.nutritionPlan.update({ where: { id: existing.id }, data });
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteNutritionPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pet = await ownedPet(req.params.petId, res);
    const existing = await prisma.nutritionPlan.findFirst({
      where: { id: req.params.planId, petId: pet.id },
    });
    if (!existing) {
      throw new HttpError(404, 'Plan not found');
    }
    await prisma.nutritionPlan.delete({ where: { id: existing.id } });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
