import type { RequestHandler } from 'express';

import { AppError } from '../../errors/AppError.js';
import { requireAuthenticatedUserId } from '../../middlewares/authenticate.js';
import { LOCAL_ATTACHMENT_PREFIX } from '../../services/attachment-storage.service.js';
import {
  createHealthRecord,
  deleteHealthRecord,
  getHealthRecordAttachmentFile,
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

const toLocalAttachmentUrl = (
  file?: Express.Multer.File
): string | null => {
  if (!file) return null;
  return `${LOCAL_ATTACHMENT_PREFIX}${file.filename}`;
};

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

export const getHealthRecordHandler: RequestHandler<RecordParams> = async (
  req,
  res
) => {
  const userId = requireAuthenticatedUserId(req);
  const { petId, recordId } = req.params;

  const record = await getHealthRecordById(petId, userId, recordId);
  res.status(200).json(record);
};

export const getHealthRecordAttachmentHandler: RequestHandler<
  RecordParams
> = async (req, res, next) => {
  const userId = requireAuthenticatedUserId(req);
  const { petId, recordId } = req.params;

  const attachment = await getHealthRecordAttachmentFile(
    petId,
    userId,
    recordId
  );

  const disposition = req.query.download === 'true' ? 'attachment' : 'inline';

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Type', attachment.mimeType);
  res.setHeader(
    'Content-Disposition',
    `${disposition}; filename="${attachment.fileName}"`
  );

  res.sendFile(attachment.filePath, (error) => {
    if (error) {
      next(error);
    }
  });
};

export const createHealthRecordHandler: RequestHandler<PetParams> = async (
  req,
  res
) => {
  const userId = requireAuthenticatedUserId(req);
  const { petId } = req.params;

  const fileUrl = toLocalAttachmentUrl(req.file);
  const validatedInput = req.body as CreateHealthRecordInput;
  const input: CreateHealthRecordInput = fileUrl
    ? { ...validatedInput, attachmentUrl: fileUrl }
    : validatedInput;

  const created = await createHealthRecord(petId, userId, input);
  res.status(201).json(created);
};

export const updateHealthRecordHandler: RequestHandler<RecordParams> = async (
  req,
  res
) => {
  const userId = requireAuthenticatedUserId(req);
  const { petId, recordId } = req.params;

  const fileUrl = toLocalAttachmentUrl(req.file);
  const validatedInput = req.body as UpdateHealthRecordInput;
  const input: UpdateHealthRecordInput = fileUrl
    ? { ...validatedInput, attachmentUrl: fileUrl }
    : validatedInput;

  const updated = await updateHealthRecord(petId, userId, recordId, input);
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
