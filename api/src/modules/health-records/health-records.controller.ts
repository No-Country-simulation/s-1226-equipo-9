import type { RequestHandler } from 'express';

import { AppError } from '../../errors/AppError.js';
import { requireAuthenticatedUserId } from '../../middlewares/authenticate.js';
import {
  createHealthRecord,
  deleteHealthRecord,
  getHealthRecordAttachment,
  getHealthRecordById,
  listHealthRecords,
  updateHealthRecord,
} from './health-records.service.js';
import type {
  CreateHealthRecordInput,
  UpdateHealthRecordInput,
} from './health-records.validator.js';
import { listHealthRecordsQuerySchema } from './health-records.validator.js';

type PetParams = { petId: string };
type RecordParams = { petId: string; recordId: string };

export const listHealthRecordsHandler: RequestHandler<PetParams> = async (
  req,
  res
) => {
  const userId = requireAuthenticatedUserId(req);
  const { petId } = req.params;

  const parsed = listHealthRecordsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Parámetros de consulta inválidos',
      parsed.error.issues.map((i) => ({
        field: i.path.join('.') || 'query',
        message: i.message,
      }))
    );
  }

  const records = await listHealthRecords(petId, userId, parsed.data);
  res.status(200).json(records);
};

export const getHealthRecordHandler: RequestHandler<RecordParams> = async (
  req,
  res
) => {
  const userId = requireAuthenticatedUserId(req);
  const { petId, recordId } = req.params;

  const record = await getHealthRecordById(petId, userId, recordId);
  res.status(200).json(record);
};

export const createHealthRecordHandler: RequestHandler<PetParams> = async (
  req,
  res
) => {
  const userId = requireAuthenticatedUserId(req);
  const { petId } = req.params;

  const input = req.body as CreateHealthRecordInput;

  const created = await createHealthRecord(
    petId,
    userId,
    input,
    req.file?.buffer
  );

  res.status(201).json(created);
};

export const updateHealthRecordHandler: RequestHandler<RecordParams> = async (
  req,
  res
) => {
  const userId = requireAuthenticatedUserId(req);
  const { petId, recordId } = req.params;

  const input = req.body as UpdateHealthRecordInput;

  const updated = await updateHealthRecord(
    petId,
    userId,
    recordId,
    input,
    req.file?.buffer
  );

  res.status(200).json(updated);
};

export const deleteHealthRecordHandler: RequestHandler<RecordParams> = async (
  req,
  res
) => {
  const userId = requireAuthenticatedUserId(req);
  const { petId, recordId } = req.params;

  await deleteHealthRecord(petId, userId, recordId);
  res.status(204).send();
};

export const getHealthRecordAttachmentHandler: RequestHandler<
  RecordParams
> = async (req, res) => {
  const userId = requireAuthenticatedUserId(req);
  const { petId, recordId } = req.params;

  const url = await getHealthRecordAttachment(petId, userId, recordId);

  res.setHeader('Cache-Control', 'no-store');

  res.status(200).json({
    url,
    expiresIn: 300,
  });
};
