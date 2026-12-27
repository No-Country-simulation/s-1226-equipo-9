import type { Request, Response, NextFunction } from 'express';

import * as professionalsService from './professionals.service.js';
import { requireAuthenticatedUserId } from '../../middlewares/authenticate.js';
import { createResourceNotFoundError } from '../../errors/resourceErrors.js';

const getProfessionalId = (req: Request): string => {
  const id = req.params.id;

  if (typeof id !== 'string' || id.trim().length === 0) {
    throw createResourceNotFoundError('PROFESSIONAL_NOT_FOUND');
  }

  return id;
};

export const createProfessional = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const professional = await professionalsService.createProfessional(
      requireAuthenticatedUserId(req),
      req.body
    );

    res.status(201).json(professional);
  } catch (error) {
    next(error);
  }
};

export const getProfessionals = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const professionals = await professionalsService.getProfessionalsByUser(
      requireAuthenticatedUserId(req)
    );

    res.status(200).json(professionals);
  } catch (error) {
    next(error);
  }
};

export const updateProfessional = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const professional = await professionalsService.updateProfessional(
      getProfessionalId(req),
      requireAuthenticatedUserId(req),
      req.body
    );

    res.status(200).json(professional);
  } catch (error) {
    next(error);
  }
};

export const deleteProfessional = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await professionalsService.deleteProfessional(
      getProfessionalId(req),
      requireAuthenticatedUserId(req)
    );

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
