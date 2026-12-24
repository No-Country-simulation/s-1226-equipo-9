import type { Request, Response, NextFunction } from 'express';
import * as petsService from './pets.service.js';
import { AppError } from '../../errors/AppError.js';

const getUserId = (req: Request): string => {
  if (!req.userId) {
    throw new AppError(
      401,
      'AUTH_TOKEN_REQUIRED',
      'Usuario autenticado no encontrado'
    );
  }

  return req.userId;
};

const getPetId = (req: Request): string => {
  const id = req.params.id;

  if (typeof id !== 'string') {
    throw new Error('ID de mascota inválido');
  }

  return id;
};

export const createPet = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const pet = await petsService.createPet(getUserId(req), req.body);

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
    const pets = await petsService.getPetsByUser(getUserId(req));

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
    const pet = await petsService.getPetById(getPetId(req), getUserId(req));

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
      getUserId(req),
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
    await petsService.deletePet(getPetId(req), getUserId(req));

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
      getUserId(req),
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
    await petsService.deletePetPhoto(getPetId(req), getUserId(req));

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
