import fs from 'node:fs/promises';
import path from 'node:path';

import { prisma } from '../../config/database.js';
import { AppError } from '../../errors/AppError.js';
import { toHealthRecordDTO, type HealthRecord } from './health-records.types.js';
import type {
  CreateHealthRecordInput,
  UpdateHealthRecordInput,
} from './health-records.validator.js';

const parseDateOnly = (value: string): Date => new Date(`${value}T00:00:00.000Z`);

const ensurePetOwnership = async (petId: string, userId: string): Promise<void> => {
  const pet = await prisma.pet.findFirst({
    where: { id: petId, userId },
    select: { id: true },
  });
  if (!pet) {
    throw new AppError(404, 'PET_NOT_FOUND', 'Mascota no encontrada');
  }
};

const ensureRecordOwnership = async (
  petId: string,
  userId: string,
  recordId: string
) => {
  await ensurePetOwnership(petId, userId);

  const record = await prisma.healthRecord.findFirst({
    where: { id: recordId, petId },
  });

  if (!record) {
    throw new AppError(
      404,
      'HEALTH_RECORD_NOT_FOUND',
      'Registro médico no encontrado'
    );
  }
  return record;
};

const safeDeleteFile = async (attachmentUrl: string | null): Promise<void> => {
  if (!attachmentUrl || !attachmentUrl.startsWith('/uploads/health-records/')) {
    return;
  }
  const fileName = path.basename(attachmentUrl);
  const filePath = path.resolve(process.cwd(), 'uploads', 'health-records', fileName);
  try {
    await fs.unlink(filePath);
  } catch {
    // archivo inexistente o sin permisos: no bloquear la operación
  }
};

export const listHealthRecords = async (
  petId: string,
  userId: string,
  type?: CreateHealthRecordInput['type']
): Promise<HealthRecord[]> => {
  await ensurePetOwnership(petId, userId);

  const records = await prisma.healthRecord.findMany({
    where: {
      petId,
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
  const record = await ensureRecordOwnership(petId, userId, recordId);
  return toHealthRecordDTO(record);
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
  const existing = await ensureRecordOwnership(petId, userId, recordId);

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

  const nextAttachmentUrl =
    input.attachmentUrl !== undefined ? input.attachmentUrl : existing.attachmentUrl;

  if (
    input.attachmentUrl !== undefined &&
    existing.attachmentUrl &&
    existing.attachmentUrl !== input.attachmentUrl
  ) {
    await safeDeleteFile(existing.attachmentUrl);
  }

  const updated = await prisma.healthRecord.update({
    where: { id: recordId },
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

  if (
    nextType !== 'VET_VISIT' &&
    nextAttachmentUrl === null &&
    existing.attachmentUrl &&
    input.attachmentUrl === null
  ) {
    await safeDeleteFile(existing.attachmentUrl);
  }

  return toHealthRecordDTO(updated);
};

export const deleteHealthRecord = async (
  petId: string,
  userId: string,
  recordId: string
): Promise<void> => {
  const existing = await ensureRecordOwnership(petId, userId, recordId);

  await prisma.healthRecord.delete({ where: { id: recordId } });
  await safeDeleteFile(existing.attachmentUrl);
};
