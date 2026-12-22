import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock } = vi.hoisted(() => ({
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
}));

vi.mock('../src/config/database.js', () => ({
  prisma: prismaMock,
}));

import {
  createHealthRecord,
  deleteHealthRecord,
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
  attachmentUrl: null,
  attachmentPublicId: null,
  createdAt: now,
  updatedAt: now,
};

describe('health-records.service', () => {
  beforeEach(() => vi.clearAllMocks());

  it('lista registros filtrando por type', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findMany.mockResolvedValue([dbRecord]);

    const res = await listHealthRecords('pet-1', 'user-1', 'VACCINE');
    expect(res).toHaveLength(1);
    expect(res[0].appliedDate).toBe('2026-12-21');
    expect(prismaMock.healthRecord.findMany).toHaveBeenCalledWith({
      where: { petId: 'pet-1', type: 'VACCINE' },
      orderBy: { appliedDate: 'desc' },
    });
  });

  it('crea un registro VACCINE', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.create.mockResolvedValue(dbRecord);

    const res = await createHealthRecord('pet-1', 'user-1', {
      type: 'VACCINE',
      title: 'Vacuna Séxtuple',
      visitReason: null,
      dosage: null,
      appliedDate: '2026-12-21',
      nextDueDate: null,
      notes: null,
      attachmentUrl: null,
    });

    expect(res.id).toBe('hr-1');
    expect(prismaMock.healthRecord.create).toHaveBeenCalledWith({
      data: {
        petId: 'pet-1',
        type: 'VACCINE',
        title: 'Vacuna Séxtuple',
        visitReason: null,
        dosage: null,
        appliedDate: new Date('2026-12-21T00:00:00.000Z'),
        nextDueDate: null,
        notes: null,
        attachmentUrl: null,
        attachmentPublicId: null,
      },
    });
  });

  it('lanza 404 si la mascota es ajena en getHealthRecordById', async () => {
    prismaMock.pet.findFirst.mockResolvedValue(null);

    await expect(
      getHealthRecordById('pet-1', 'user-x', 'hr-1')
    ).rejects.toMatchObject({ statusCode: 404, code: 'PET_NOT_FOUND' });
  });

  it('actualiza parcialmente y valida consistencia de visitReason', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue(dbRecord);
    prismaMock.healthRecord.update.mockResolvedValue({
      ...dbRecord,
      type: 'VET_VISIT',
      visitReason: 'GENERAL',
    });

    const res = await updateHealthRecord('pet-1', 'user-1', 'hr-1', {
      type: 'VET_VISIT',
      visitReason: 'GENERAL',
    });
    expect(res.type).toBe('VET_VISIT');
    expect(res.visitReason).toBe('GENERAL');
  });

  it('rechaza cambiar a VET_VISIT sin visitReason', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue(dbRecord);

    await expect(
      updateHealthRecord('pet-1', 'user-1', 'hr-1', { type: 'VET_VISIT' })
    ).rejects.toMatchObject({ statusCode: 400, code: 'VALIDATION_ERROR' });
  });

  it('elimina registro existente', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue(dbRecord);
    prismaMock.healthRecord.delete.mockResolvedValue(dbRecord);

    await deleteHealthRecord('pet-1', 'user-1', 'hr-1');
    expect(prismaMock.healthRecord.delete).toHaveBeenCalledWith({
      where: { id: 'hr-1' },
    });
  });
});
