import fs from 'node:fs/promises';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock, safeDeleteAttachmentFileMock } = vi.hoisted(() => ({
  prismaMock: {
    pet: { findFirst: vi.fn() },
    healthRecord: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
  safeDeleteAttachmentFileMock: vi.fn(),
}));

vi.mock('../src/config/database.js', () => ({
  prisma: prismaMock,
}));

vi.mock('../src/services/attachment-storage.service.js', async (importOriginal) => {
  const actual =
    await importOriginal<
      typeof import('../src/services/attachment-storage.service.js')
    >();
  return {
    ...actual,
    safeDeleteAttachmentFile: safeDeleteAttachmentFileMock,
  };
});

import { HEALTH_RECORDS_UPLOAD_DIR } from '../src/services/attachment-storage.service.js';
import {
  createHealthRecord,
  deleteHealthRecord,
  getHealthRecordAttachmentFile,
  getHealthRecordById,
  listHealthRecords,
  updateHealthRecord,
} from '../src/modules/health-records/health-records.service.js';

const now = new Date('2026-12-21T10:00:00Z');
const applied = new Date('2026-12-21T00:00:00.000Z');

const dbRecord = {
  id: 'hr-1',
  petId: 'pet-1',
  type: 'VACCINE' as const,
  title: 'Vacuna Séxtuple',
  visitReason: null,
  dosage: null,
  appliedDate: applied,
  nextDueDate: null,
  notes: null,
  attachmentUrl: null as string | null,
  createdAt: now,
  updatedAt: now,
};

const createdTempFiles: string[] = [];

describe('health-records.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    safeDeleteAttachmentFileMock.mockResolvedValue(undefined);
  });

  afterEach(async () => {
    await Promise.all(
      createdTempFiles.splice(0).map(async (filePath) => {
        try {
          await fs.unlink(filePath);
        } catch {
          // ya eliminado
        }
      })
    );
  });

  it('lista registros filtrando por type y userId', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findMany.mockResolvedValue([dbRecord]);

    const res = await listHealthRecords('pet-1', 'user-1', 'VACCINE');
    expect(res).toHaveLength(1);
    expect(res[0].appliedDate).toBe('2026-12-21');
    expect(prismaMock.healthRecord.findMany).toHaveBeenCalledWith({
      where: { petId: 'pet-1', pet: { userId: 'user-1' }, type: 'VACCINE' },
      orderBy: { appliedDate: 'desc' },
    });
  });

  it('crea un registro VACCINE y expone URL protegida para adjuntos locales', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.create.mockResolvedValue({
      ...dbRecord,
      attachmentUrl: '/uploads/health-records/test-123.pdf',
    });

    const res = await createHealthRecord('pet-1', 'user-1', {
      type: 'VACCINE',
      title: 'Vacuna Séxtuple',
      visitReason: null,
      dosage: null,
      appliedDate: '2026-12-21',
      nextDueDate: null,
      notes: null,
      attachmentUrl: '/uploads/health-records/test-123.pdf',
    });

    expect(res.id).toBe('hr-1');
    expect(res.attachmentUrl).toBe(
      '/api/v1/pets/pet-1/health-records/hr-1/attachment'
    );
  });

  it('conserva URLs https externas en el DTO', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue({
      ...dbRecord,
      attachmentUrl: 'https://res.cloudinary.com/demo/image/upload/cartilla.png',
    });

    const res = await getHealthRecordById('pet-1', 'user-1', 'hr-1');
    expect(res.attachmentUrl).toBe(
      'https://res.cloudinary.com/demo/image/upload/cartilla.png'
    );
  });

  it('lanza 404 si la mascota es ajena en getHealthRecordById', async () => {
    prismaMock.pet.findFirst.mockResolvedValue(null);

    await expect(
      getHealthRecordById('pet-1', 'user-x', 'hr-1')
    ).rejects.toMatchObject({ statusCode: 404, code: 'PET_NOT_FOUND' });
  });

  it('actualiza parcialmente con where compuesto y borra el archivo previo solo después de éxito en BD', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue({
      ...dbRecord,
      attachmentUrl: '/uploads/health-records/old.pdf',
    });
    prismaMock.healthRecord.update.mockResolvedValue({
      ...dbRecord,
      type: 'VET_VISIT',
      visitReason: 'GENERAL',
      attachmentUrl: null,
    });

    const res = await updateHealthRecord('pet-1', 'user-1', 'hr-1', {
      type: 'VET_VISIT',
      visitReason: 'GENERAL',
      attachmentUrl: null,
    });

    expect(res.type).toBe('VET_VISIT');
    expect(prismaMock.healthRecord.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'hr-1', petId: 'pet-1', pet: { userId: 'user-1' } },
      })
    );
    expect(safeDeleteAttachmentFileMock).toHaveBeenCalledWith(
      '/uploads/health-records/old.pdf'
    );
    expect(
      prismaMock.healthRecord.update.mock.invocationCallOrder[0]
    ).toBeLessThan(safeDeleteAttachmentFileMock.mock.invocationCallOrder[0]);
  });

  it('no borra el archivo anterior si update falla en BD', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue({
      ...dbRecord,
      attachmentUrl: '/uploads/health-records/old.pdf',
    });
    prismaMock.healthRecord.update.mockRejectedValue({ code: 'P2025' });

    await expect(
      updateHealthRecord('pet-1', 'user-1', 'hr-1', { attachmentUrl: null })
    ).rejects.toMatchObject({
      statusCode: 404,
      code: 'HEALTH_RECORD_NOT_FOUND',
    });
    expect(safeDeleteAttachmentFileMock).not.toHaveBeenCalled();
  });

  it('rechaza cambiar a VET_VISIT sin visitReason', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue(dbRecord);

    await expect(
      updateHealthRecord('pet-1', 'user-1', 'hr-1', { type: 'VET_VISIT' })
    ).rejects.toMatchObject({ statusCode: 400, code: 'VALIDATION_ERROR' });
  });

  it('elimina registro existente con where compuesto y limpia adjunto después', async () => {
    const existing = {
      ...dbRecord,
      attachmentUrl: '/uploads/health-records/delete-me.pdf',
    };
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue(existing);
    prismaMock.healthRecord.delete.mockResolvedValue(existing);

    await deleteHealthRecord('pet-1', 'user-1', 'hr-1');

    expect(prismaMock.healthRecord.delete).toHaveBeenCalledWith({
      where: { id: 'hr-1', petId: 'pet-1', pet: { userId: 'user-1' } },
    });
    expect(safeDeleteAttachmentFileMock).toHaveBeenCalledWith(
      '/uploads/health-records/delete-me.pdf'
    );
    expect(
      prismaMock.healthRecord.delete.mock.invocationCallOrder[0]
    ).toBeLessThan(safeDeleteAttachmentFileMock.mock.invocationCallOrder[0]);
  });

  it('resuelve un archivo local existente en getHealthRecordAttachmentFile', async () => {
    await fs.mkdir(HEALTH_RECORDS_UPLOAD_DIR, { recursive: true });
    const fileName = `svc-test-${Date.now()}.pdf`;
    const filePath = path.join(HEALTH_RECORDS_UPLOAD_DIR, fileName);
    await fs.writeFile(filePath, '%PDF-1.4');
    createdTempFiles.push(filePath);

    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue({
      ...dbRecord,
      attachmentUrl: `/uploads/health-records/${fileName}`,
    });

    const result = await getHealthRecordAttachmentFile('pet-1', 'user-1', 'hr-1');
    expect(result.fileName).toBe(fileName);
    expect(result.mimeType).toBe('application/pdf');
  });

  it.each([
    null,
    'https://res.cloudinary.com/demo/image/upload/cartilla.png',
    '/uploads/health-records/../../.env',
    '/uploads/health-records/no-existe.pdf',
  ])(
    'lanza 404 ATTACHMENT_NOT_FOUND para attachmentUrl no local/inexistente: %s',
    async (attachmentUrl) => {
      prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
      prismaMock.healthRecord.findFirst.mockResolvedValue({
        ...dbRecord,
        attachmentUrl,
      });

      await expect(
        getHealthRecordAttachmentFile('pet-1', 'user-1', 'hr-1')
      ).rejects.toMatchObject({
        statusCode: 404,
        code: 'ATTACHMENT_NOT_FOUND',
      });
    }
  );
});
