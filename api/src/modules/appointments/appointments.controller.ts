import type { RequestHandler } from 'express';

import { requireAuthenticatedUserId } from '../../middlewares/authenticate.js';
import { AppError } from '../../errors/AppError.js';
import * as appointmentsService from './appointments.service.js';
import { listAppointmentsQuerySchema } from './appointments.validation.js';

export const createAppointment: RequestHandler = async (req, res) => {
  const appointment = await appointmentsService.createAppointment(
    requireAuthenticatedUserId(req),
    req.body
  );

  res.status(201).json(appointment);
};

export const listAppointments: RequestHandler = async (req, res) => {
  const result = listAppointmentsQuerySchema.safeParse(req.query);

  if (!result.success) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Parámetros inválidos',
      result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'query',
        message: issue.message,
      }))
    );
  }

  const appointments = await appointmentsService.listAppointments(
    requireAuthenticatedUserId(req),
    result.data
  );

  res.status(200).json(appointments);
};

export const getAppointment: RequestHandler<{
  id: string;
}> = async (req, res) => {
  const appointment = await appointmentsService.getAppointment(
    req.params.id,
    requireAuthenticatedUserId(req)
  );

  res.status(200).json(appointment);
};

export const updateAppointment: RequestHandler<{
  id: string;
}> = async (req, res) => {
  const appointment = await appointmentsService.updateAppointment(
    req.params.id,
    requireAuthenticatedUserId(req),
    req.body
  );

  res.status(200).json(appointment);
};

export const updateAppointmentStatus: RequestHandler<{
  id: string;
}> = async (req, res) => {
  const appointment = await appointmentsService.updateAppointmentStatus(
    req.params.id,
    requireAuthenticatedUserId(req),
    req.body
  );

  res.status(200).json(appointment);
};
