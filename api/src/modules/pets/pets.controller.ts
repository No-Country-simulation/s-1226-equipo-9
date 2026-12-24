import type { Request, Response, NextFunction } from 'express';
import * as petsService from './pets.service.js';
import { requireAuthenticatedUserId } from '../../middlewares/authenticate.js';
import { AppError } from '../../errors/AppError.js';
import { createResourceNotFoundError } from '../../errors/resourceErrors.js';

const getPetId = (req: Request): string => {
  const id = req.params.id;

  if (typeof id !== 'string' || id.trim().length === 0) {
    throw createResourceNotFoundError('PET_NOT_FOUND');
  }

  return id;
};

export const createPet = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const pet = await petsService.createPet(
      requireAuthenticatedUserId(req),
      req.body
    );

    res.status(201).json(pet);
  } catch (error) {
    next(error);
  }
};

export const getPets = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const pets = await petsService.getPetsByUser(requireAuthenticatedUserId(req));

    res.status(200).json(pets);
  } catch (error) {
    next(error);
  }
};

export const getPetById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const pet = await petsService.getPetById(
      getPetId(req),
      requireAuthenticatedUserId(req)
    );

    res.status(200).json(pet);
  } catch (error) {
    next(error);
  }
};

export const updatePet = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const pet = await petsService.updatePet(
      getPetId(req),
      requireAuthenticatedUserId(req),
      req.body
    );

    res.status(200).json(pet);
  } catch (error) {
    next(error);
  }
};

export const deletePet = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await petsService.deletePet(getPetId(req), requireAuthenticatedUserId(req));

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const uploadPetPhoto = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.file) {
      throw new AppError(400, 'FILE_REQUIRED', 'La fotografía es obligatoria');
    }

    const pet = await petsService.uploadPetPhoto(
      getPetId(req),
      requireAuthenticatedUserId(req),
      req.file.buffer
    );

    res.status(200).json(pet);
  } catch (error) {
    next(error);
  }
};

export const deletePetPhoto = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await petsService.deletePetPhoto(
      getPetId(req),
      requireAuthenticatedUserId(req)
    );

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
