import type { RequestHandler } from 'express';

import { AppError } from '../../errors/AppError.js';
import {
  createHealthRecord,
  deleteHealthRecord,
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

const toAttachmentUrl = (
  file?: Express.Multer.File
): string | null => {
  if (!file) return null;
  return `/uploads/health-records/${file.filename}`;
};

export const listHealthRecordsHandler: RequestHandler<PetParams> = async (req, res) => {
  const userId = req.userId!;
  const { petId } = req.params;

  const parsed = listHealthRecordsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Parámetro type inválido',
      parsed.error.issues.map((i) => ({
        field: i.path.join('.') || 'type',
        message: i.message,
      }))
    );
  }

  const records = await listHealthRecords(petId, userId, parsed.data.type);
  res.status(200).json(records);
};

export const getHealthRecordHandler: RequestHandler<RecordParams> = async (req, res) => {
  const userId = req.userId!;
  const { petId, recordId } = req.params;

  const record = await getHealthRecordById(petId, userId, recordId);
  res.status(200).json(record);
};

export const createHealthRecordHandler: RequestHandler<PetParams> = async (req, res) => {
  const userId = req.userId!;
  const { petId } = req.params;

  const fileUrl = toAttachmentUrl(req.file);
  const input = req.body as CreateHealthRecordInput;

  if (fileUrl) {
    input.attachmentUrl = fileUrl;
  }

  const created = await createHealthRecord(petId, userId, input);
  res.status(201).json(created);
};

export const updateHealthRecordHandler: RequestHandler<RecordParams> = async (req, res) => {
  const userId = req.userId!;
  const { petId, recordId } = req.params;

  const fileUrl = toAttachmentUrl(req.file);
  const input = req.body as UpdateHealthRecordInput;

  if (fileUrl) {
    input.attachmentUrl = fileUrl;
  }

  const updated = await updateHealthRecord(petId, userId, recordId, input);
  res.status(200).json(updated);
};

export const deleteHealthRecordHandler: RequestHandler<RecordParams> = async (req, res) => {
  const userId = req.userId!;
  const { petId, recordId } = req.params;

  await deleteHealthRecord(petId, userId, recordId);
  res.status(204).send();
};