import type { Request, Response, NextFunction } from 'express';
import * as petsService from './pets.service.js';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
  };
}

const getUserId = (req: Request): string => {
  const user = (req as AuthenticatedRequest).user;

  if (!user?.id) {
    throw new Error('Usuario autenticado no encontrado');
  }

  return user.id;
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
  next: NextFunction,
): Promise<void> => {
  try {
    const pet = await petsService.createPet(
      getUserId(req),
      req.body,
    );

    res.status(201).json({
      message: 'Mascota creada correctamente',
      data: pet,
    });
  } catch (error) {
    next(error);
  }
};

export const getPets = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const pets = await petsService.getPetsByUser(
      getUserId(req),
    );

    res.status(200).json({
      data: pets,
    });
  } catch (error) {
    next(error);
  }
};

export const getPetById = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const pet = await petsService.getPetById(
      getPetId(req),
      getUserId(req),
    );

    res.status(200).json({
      data: pet,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePet = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const pet = await petsService.updatePet(
      getPetId(req),
      getUserId(req),
      req.body,
    );

    res.status(200).json({
      message: 'Mascota actualizada correctamente',
      data: pet,
    });
  } catch (error) {
    next(error);
  }
};

export const deletePet = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await petsService.deletePet(
      getPetId(req),
      getUserId(req),
    );

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

