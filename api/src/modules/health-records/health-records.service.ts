import { prisma } from '../../config/database.js';
import { AppError } from '../../errors/AppError.js';
import {
  createResourceNotFoundError,
  isPrismaRecordNotFound,
} from '../../errors/resourceErrors.js';
import {
  ensureHealthRecordOwnership,
  ensurePetOwnership,
} from '../../services/ownership.service.js';
import {
  uploadFile,
  deleteFile,
  generateSignedUrl,
} from '../../services/cloudinary.service.js';
import {
  toHealthRecordDTO,
  type HealthRecord,
} from './health-records.types.js';
import type {
  CreateHealthRecordInput,
  ListHealthRecordsQuery,
  UpdateHealthRecordInput,
} from './health-records.validator.js';

const parseDateOnly = (value: string): Date =>
  new Date(`${value}T00:00:00.000Z`);

const safeDeleteFile = async (publicId: string | null): Promise<void> => {
  if (!publicId) return;

  try {
    await deleteFile(publicId, 'authenticated');
  } catch {
    console.error('Error deleting attachment from Cloudinary');
  }
};

export const listHealthRecords = async (
  petId: string,
  userId: string,
  filters: ListHealthRecordsQuery = {}
): Promise<HealthRecord[]> => {
  await ensurePetOwnership(petId, userId);

  const { type, from, to, nextDueFrom, nextDueTo } = filters;

  const appliedDate =
    from || to
      ? {
          ...(from ? { gte: parseDateOnly(from) } : {}),
          ...(to ? { lte: parseDateOnly(to) } : {}),
        }
      : undefined;

  const nextDueDate =
    nextDueFrom || nextDueTo
      ? {
          ...(nextDueFrom ? { gte: parseDateOnly(nextDueFrom) } : {}),
          ...(nextDueTo ? { lte: parseDateOnly(nextDueTo) } : {}),
        }
      : undefined;

  const records = await prisma.healthRecord.findMany({
    where: {
      petId,
      pet: { userId },
      ...(type ? { type } : {}),
      ...(appliedDate ? { appliedDate } : {}),
      ...(nextDueDate ? { nextDueDate } : {}),
    },
    orderBy: [{ appliedDate: 'desc' }, { createdAt: 'desc' }],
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

export const createHealthRecord = async (
  petId: string,
  userId: string,
  input: CreateHealthRecordInput,
  attachment?: Buffer
): Promise<HealthRecord> => {
  await ensurePetOwnership(petId, userId);

  const asset = attachment
    ? await uploadFile(attachment, 'health-records')
    : null;

  try {
    const created = await prisma.healthRecord.create({
      data: {
        petId,
        type: input.type,
        title: input.title,
        visitReason: input.visitReason ?? null,
        dosage: input.dosage ?? null,
        appliedDate: parseDateOnly(input.appliedDate),
        nextDueDate: input.nextDueDate
          ? parseDateOnly(input.nextDueDate)
          : null,
        notes: input.notes ?? null,
        attachmentUrl: asset?.url ?? null,
        attachmentPublicId: asset?.publicId ?? null,
      },
    });

    return toHealthRecordDTO(created);
  } catch (error) {
    await safeDeleteFile(asset?.publicId ?? null);
    throw error;
  }
};

export const updateHealthRecord = async (
  petId: string,
  userId: string,
  recordId: string,
  input: UpdateHealthRecordInput,
  attachment?: Buffer
): Promise<HealthRecord> => {
  const existing = await ensureHealthRecordOwnership(
    petId,
    userId,
    recordId
  );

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
      'visitReason debe ser null u omitirse'
    );
  }

  const asset = attachment
    ? await uploadFile(attachment, 'health-records')
    : null;

  const removeAttachment = !asset && input.attachmentUrl === null;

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
        ...(asset
          ? {
              attachmentUrl: asset.url,
              attachmentPublicId: asset.publicId,
            }
          : {}),
        ...(removeAttachment
          ? {
              attachmentUrl: null,
              attachmentPublicId: null,
            }
          : {}),
      },
    });
  } catch (error) {
    await safeDeleteFile(asset?.publicId ?? null);

    if (isPrismaRecordNotFound(error)) {
      throw createResourceNotFoundError('HEALTH_RECORD_NOT_FOUND');
    }

    throw error;
  }

  if (asset || removeAttachment) {
    await safeDeleteFile(existing.attachmentPublicId);
  }

  return toHealthRecordDTO(updated);
};

export const deleteHealthRecord = async (
  petId: string,
  userId: string,
  recordId: string
): Promise<void> => {
  const existing = await ensureHealthRecordOwnership(
    petId,
    userId,
    recordId
  );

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

  await safeDeleteFile(existing.attachmentPublicId);
};

export const getHealthRecordAttachment = async (
  petId: string,
  userId: string,
  recordId: string
): Promise<string> => {
  const record = await ensureHealthRecordOwnership(petId, userId, recordId);

  if (!record.attachmentPublicId || !record.attachmentUrl) {
    throw new AppError(
      404,
      'ATTACHMENT_NOT_FOUND',
      'Archivo adjunto no encontrado'
    );
  }

  const format = new URL(record.attachmentUrl).pathname
    .split('.')
    .pop()
    ?.toLowerCase();

  if (!format || !['jpg', 'jpeg', 'png', 'pdf'].includes(format)) {
    throw new AppError(
      500,
      'INVALID_ATTACHMENT_FORMAT',
      'No se pudo identificar el formato del archivo'
    );
  }

  return generateSignedUrl(record.attachmentPublicId, format);
};
