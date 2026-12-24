import { constants as fsConstants } from 'node:fs';
import fs from 'node:fs/promises';

import { prisma } from '../../config/database.js';
import { AppError } from '../../errors/AppError.js';
import {
  createResourceNotFoundError,
  isPrismaRecordNotFound,
} from '../../errors/resourceErrors.js';
import {
  LOCAL_ATTACHMENT_PREFIX,
  getSafeMimeTypeForFilename,
  resolveSafeLocalAttachmentPath,
  safeDeleteAttachmentFile,
} from '../../services/attachment-storage.service.js';
import {
  ensureHealthRecordOwnership,
  ensurePetOwnership,
} from '../../services/ownership.service.js';
import { toHealthRecordDTO, type HealthRecord } from './health-records.types.js';
import type {
  CreateHealthRecordInput,
  UpdateHealthRecordInput,
} from './health-records.validator.js';

const parseDateOnly = (value: string): Date =>
  new Date(`${value}T00:00:00.000Z`);

export interface HealthRecordAttachmentFile {
  filePath: string;
  fileName: string;
  mimeType: string;
}

export const listHealthRecords = async (
  petId: string,
  userId: string,
  type?: CreateHealthRecordInput['type']
): Promise<HealthRecord[]> => {
  await ensurePetOwnership(petId, userId);

  const records = await prisma.healthRecord.findMany({
    where: {
      petId,
      pet: { userId },
      ...(type ? { type } : {}),
    },
    orderBy: { appliedDate: 'desc' },
  });

  return records.map(toHealthRecordDTO);
};

export const getHealthRecordById = async (
  petId: string,
  userId: string,
  recordId: string
): Promise<HealthRecord> => {
  const record = await ensureHealthRecordOwnership(petId, userId, recordId);
  return toHealthRecordDTO(record);
};

export const getHealthRecordAttachmentFile = async (
  petId: string,
  userId: string,
  recordId: string
): Promise<HealthRecordAttachmentFile> => {
  const record = await ensureHealthRecordOwnership(petId, userId, recordId);
  const resolvedPath = await resolveSafeLocalAttachmentPath(
    record.attachmentUrl
  );

  if (!resolvedPath || !record.attachmentUrl) {
    throw createResourceNotFoundError('ATTACHMENT_NOT_FOUND');
  }

  try {
    await fs.access(resolvedPath, fsConstants.R_OK);
  } catch {
    throw createResourceNotFoundError('ATTACHMENT_NOT_FOUND');
  }

  return {
    filePath: resolvedPath,
    fileName: record.attachmentUrl.slice(LOCAL_ATTACHMENT_PREFIX.length),
    mimeType: getSafeMimeTypeForFilename(resolvedPath),
  };
};

export const createHealthRecord = async (
  petId: string,
  userId: string,
  input: CreateHealthRecordInput
): Promise<HealthRecord> => {
  await ensurePetOwnership(petId, userId);

  const created = await prisma.healthRecord.create({
    data: {
      petId,
      type: input.type,
      title: input.title,
      visitReason: input.visitReason ?? null,
      dosage: input.dosage ?? null,
      appliedDate: parseDateOnly(input.appliedDate),
      nextDueDate: input.nextDueDate ? parseDateOnly(input.nextDueDate) : null,
      notes: input.notes ?? null,
      attachmentUrl: input.attachmentUrl ?? null,
    },
  });

  return toHealthRecordDTO(created);
};

export const updateHealthRecord = async (
  petId: string,
  userId: string,
  recordId: string,
  input: UpdateHealthRecordInput
): Promise<HealthRecord> => {
  const existing = await ensureHealthRecordOwnership(petId, userId, recordId);

  const nextType = input.type ?? existing.type;
  const nextVisitReason =
    input.visitReason !== undefined ? input.visitReason : existing.visitReason;

  if (nextType === 'VET_VISIT' && !nextVisitReason) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'visitReason es obligatorio cuando type es VET_VISIT'
    );
  }
  if (nextType !== 'VET_VISIT' && nextVisitReason) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'visitReason debe ser null u omitirse para VACCINE o DEWORMING'
    );
  }

  let updated;
  try {
    updated = await prisma.healthRecord.update({
      where: { id: recordId, petId, pet: { userId } },
      data: {
        ...(input.type !== undefined ? { type: input.type } : {}),
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.visitReason !== undefined
          ? { visitReason: input.visitReason }
          : {}),
        ...(input.dosage !== undefined ? { dosage: input.dosage } : {}),
        ...(input.appliedDate !== undefined
          ? { appliedDate: parseDateOnly(input.appliedDate) }
          : {}),
        ...(input.nextDueDate !== undefined
          ? {
              nextDueDate: input.nextDueDate
                ? parseDateOnly(input.nextDueDate)
                : null,
            }
          : {}),
        ...(input.notes !== undefined ? { notes: input.notes } : {}),
        ...(input.attachmentUrl !== undefined
          ? { attachmentUrl: input.attachmentUrl }
          : {}),
      },
    });
  } catch (error) {
    if (isPrismaRecordNotFound(error)) {
      throw createResourceNotFoundError('HEALTH_RECORD_NOT_FOUND');
    }
    throw error;
  }

  if (
    input.attachmentUrl !== undefined &&
    existing.attachmentUrl &&
    existing.attachmentUrl !== input.attachmentUrl
  ) {
    await safeDeleteAttachmentFile(existing.attachmentUrl);
  }

  return toHealthRecordDTO(updated);
};

export const deleteHealthRecord = async (
  petId: string,
  userId: string,
  recordId: string
): Promise<void> => {
  const existing = await ensureHealthRecordOwnership(petId, userId, recordId);

  try {
    await prisma.healthRecord.delete({
      where: { id: recordId, petId, pet: { userId } },
    });
  } catch (error) {
    if (isPrismaRecordNotFound(error)) {
      throw createResourceNotFoundError('HEALTH_RECORD_NOT_FOUND');
    }
    throw error;
  }

  await safeDeleteAttachmentFile(existing.attachmentUrl);
};
