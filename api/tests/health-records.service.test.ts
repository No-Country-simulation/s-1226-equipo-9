import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock, cloudinaryMock } = vi.hoisted(() => ({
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
  cloudinaryMock: {
    uploadFile: vi.fn(),
    deleteFile: vi.fn(),
    generateSignedUrl: vi.fn(),
  },
}));

vi.mock('../src/config/database.js', () => ({
  prisma: prismaMock,
}));

vi.mock('../src/services/cloudinary.service.js', () => cloudinaryMock);

import {
  createHealthRecord,
  deleteHealthRecord,
  getHealthRecordAttachment,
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
  attachmentPublicId: null as string | null,
  createdAt: now,
  updatedAt: now,
};

const cloudinaryAsset = {
  publicId: 'pet-health-tracker/health-records/new',
  url: 'https://res.cloudinary.com/demo/image/authenticated/new.pdf',
  resourceType: 'image' as const,
  deliveryType: 'authenticated' as const,
};

describe('health-records.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cloudinaryMock.uploadFile.mockResolvedValue(cloudinaryAsset);
    cloudinaryMock.deleteFile.mockResolvedValue(undefined);
    cloudinaryMock.generateSignedUrl.mockReturnValue(
      'https://res.cloudinary.com/demo/signed-url'
    );
  });

  it('lista registros filtrando por type y userId', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findMany.mockResolvedValue([dbRecord]);

    const res = await listHealthRecords('pet-1', 'user-1', {
      type: 'VACCINE',
    });
    expect(res).toHaveLength(1);
    expect(res[0].appliedDate).toBe('2026-12-21');
    expect(prismaMock.healthRecord.findMany).toHaveBeenCalledWith({
      where: { petId: 'pet-1', pet: { userId: 'user-1' }, type: 'VACCINE' },
      orderBy: [{ appliedDate: 'desc' }, { createdAt: 'desc' }],
    });
  });

  it('filtra por rango de fecha de aplicación', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findMany.mockResolvedValue([dbRecord]);

    await listHealthRecords('pet-1', 'user-1', {
      from: '2026-01-01',
      to: '2026-12-31',
    });

    expect(prismaMock.healthRecord.findMany).toHaveBeenCalledWith({
      where: {
        petId: 'pet-1',
        pet: { userId: 'user-1' },
        appliedDate: {
          gte: new Date('2026-01-01T00:00:00.000Z'),
          lte: new Date('2026-12-31T00:00:00.000Z'),
        },
      },
      orderBy: [{ appliedDate: 'desc' }, { createdAt: 'desc' }],
    });
  });

  it('filtra por rango de próximo vencimiento', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findMany.mockResolvedValue([dbRecord]);

    await listHealthRecords('pet-1', 'user-1', {
      nextDueFrom: '2026-02-01',
      nextDueTo: '2026-02-28',
    });

    expect(prismaMock.healthRecord.findMany).toHaveBeenCalledWith({
      where: {
        petId: 'pet-1',
        pet: { userId: 'user-1' },
        nextDueDate: {
          gte: new Date('2026-02-01T00:00:00.000Z'),
          lte: new Date('2026-02-28T00:00:00.000Z'),
        },
      },
      orderBy: [{ appliedDate: 'desc' }, { createdAt: 'desc' }],
    });
  });

  it('combina todos los filtros con el aislamiento por usuario', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findMany.mockResolvedValue([]);

    await listHealthRecords('pet-1', 'user-1', {
      type: 'DEWORMING',
      from: '2026-01-01',
      to: '2026-06-30',
      nextDueFrom: '2026-07-01',
      nextDueTo: '2026-12-31',
    });

    expect(prismaMock.healthRecord.findMany).toHaveBeenCalledWith({
      where: {
        petId: 'pet-1',
        pet: { userId: 'user-1' },
        type: 'DEWORMING',
        appliedDate: {
          gte: new Date('2026-01-01T00:00:00.000Z'),
          lte: new Date('2026-06-30T00:00:00.000Z'),
        },
        nextDueDate: {
          gte: new Date('2026-07-01T00:00:00.000Z'),
          lte: new Date('2026-12-31T00:00:00.000Z'),
        },
      },
      orderBy: [{ appliedDate: 'desc' }, { createdAt: 'desc' }],
    });
  });

  it('soporta límites abiertos en los rangos', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findMany.mockResolvedValue([]);

    await listHealthRecords('pet-1', 'user-1', {
      from: '2026-01-01',
      nextDueTo: '2026-12-31',
    });

    expect(prismaMock.healthRecord.findMany).toHaveBeenCalledWith({
      where: {
        petId: 'pet-1',
        pet: { userId: 'user-1' },
        appliedDate: { gte: new Date('2026-01-01T00:00:00.000Z') },
        nextDueDate: { lte: new Date('2026-12-31T00:00:00.000Z') },
      },
      orderBy: [{ appliedDate: 'desc' }, { createdAt: 'desc' }],
    });
  });

  it('no consulta registros si la mascota es ajena', async () => {
    prismaMock.pet.findFirst.mockResolvedValue(null);

    await expect(
      listHealthRecords('pet-1', 'user-x', { type: 'VACCINE' })
    ).rejects.toMatchObject({ statusCode: 404, code: 'PET_NOT_FOUND' });
    expect(prismaMock.healthRecord.findMany).not.toHaveBeenCalled();
  });

  it('lanza 404 PET_NOT_FOUND si la mascota es ajena', async () => {
    prismaMock.pet.findFirst.mockResolvedValue(null);

    await expect(
      listHealthRecords('pet-1', 'user-x')
    ).rejects.toMatchObject({ statusCode: 404, code: 'PET_NOT_FOUND' });
  });

  it('crea un registro VACCINE sin adjunto', async () => {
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
    expect(cloudinaryMock.uploadFile).not.toHaveBeenCalled();
  });

  it('sube el adjunto a Cloudinary y guarda su URL y publicId', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.create.mockResolvedValue({
      ...dbRecord,
      attachmentUrl: cloudinaryAsset.url,
      attachmentPublicId: cloudinaryAsset.publicId,
    });

    const buffer = Buffer.from('%PDF-1.4');
    const res = await createHealthRecord(
      'pet-1',
      'user-1',
      {
        type: 'VACCINE',
        title: 'Vacuna Séxtuple',
        visitReason: null,
        dosage: null,
        appliedDate: '2026-12-21',
        nextDueDate: null,
        notes: null,
        attachmentUrl: null,
      },
      buffer
    );

    expect(res.attachmentUrl).toBe(cloudinaryAsset.url);
    expect(cloudinaryMock.uploadFile).toHaveBeenCalledWith(
      buffer,
      'health-records'
    );
    expect(prismaMock.healthRecord.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        attachmentUrl: cloudinaryAsset.url,
        attachmentPublicId: cloudinaryAsset.publicId,
      }),
    });
  });

  it('limpia el archivo subido si falla la creación en BD', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.create.mockRejectedValue(new Error('DB down'));

    await expect(
      createHealthRecord(
        'pet-1',
        'user-1',
        {
          type: 'VACCINE',
          title: 'Vacuna',
          visitReason: null,
          dosage: null,
          appliedDate: '2026-12-21',
          nextDueDate: null,
          notes: null,
          attachmentUrl: null,
        },
        Buffer.from('%PDF-1.4')
      )
    ).rejects.toThrow('DB down');

    expect(cloudinaryMock.deleteFile).toHaveBeenCalledWith(
      cloudinaryAsset.publicId,
      'authenticated'
    );
  });

  it('lanza 404 si la mascota es ajena en getHealthRecordById', async () => {
    prismaMock.pet.findFirst.mockResolvedValue(null);

    await expect(
      getHealthRecordById('pet-1', 'user-x', 'hr-1')
    ).rejects.toMatchObject({ statusCode: 404, code: 'PET_NOT_FOUND' });
  });

  it('lanza 404 HEALTH_RECORD_NOT_FOUND si el registro no pertenece a la mascota', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue(null);

    await expect(
      getHealthRecordById('pet-1', 'user-1', 'hr-ajeno')
    ).rejects.toMatchObject({
      statusCode: 404,
      code: 'HEALTH_RECORD_NOT_FOUND',
    });
  });

  it('actualiza parcialmente con where compuesto y valida consistencia de visitReason', async () => {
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
    expect(prismaMock.healthRecord.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'hr-1', petId: 'pet-1', pet: { userId: 'user-1' } },
      })
    );
  });

  it('borra el adjunto anterior de Cloudinary solo después de actualizar en BD', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue({
      ...dbRecord,
      attachmentUrl: 'https://res.cloudinary.com/demo/image/authenticated/old.pdf',
      attachmentPublicId: 'pet-health-tracker/health-records/old',
    });
    prismaMock.healthRecord.update.mockResolvedValue({
      ...dbRecord,
      attachmentUrl: null,
      attachmentPublicId: null,
    });

    await updateHealthRecord('pet-1', 'user-1', 'hr-1', {
      attachmentUrl: null,
    });

    expect(cloudinaryMock.deleteFile).toHaveBeenCalledWith(
      'pet-health-tracker/health-records/old',
      'authenticated'
    );
    expect(
      prismaMock.healthRecord.update.mock.invocationCallOrder[0]
    ).toBeLessThan(cloudinaryMock.deleteFile.mock.invocationCallOrder[0]);
  });

  it('no borra el adjunto anterior si update falla en BD y convierte P2025 en 404', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue({
      ...dbRecord,
      attachmentUrl: 'https://res.cloudinary.com/demo/image/authenticated/old.pdf',
      attachmentPublicId: 'pet-health-tracker/health-records/old',
    });
    prismaMock.healthRecord.update.mockRejectedValue({ code: 'P2025' });

    await expect(
      updateHealthRecord('pet-1', 'user-1', 'hr-1', { attachmentUrl: null })
    ).rejects.toMatchObject({
      statusCode: 404,
      code: 'HEALTH_RECORD_NOT_FOUND',
    });
    expect(cloudinaryMock.deleteFile).not.toHaveBeenCalled();
  });

  it('rechaza cambiar a VET_VISIT sin visitReason', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue(dbRecord);

    await expect(
      updateHealthRecord('pet-1', 'user-1', 'hr-1', { type: 'VET_VISIT' })
    ).rejects.toMatchObject({ statusCode: 400, code: 'VALIDATION_ERROR' });
  });

  it('elimina registro con where compuesto y limpia el adjunto después', async () => {
    const existing = {
      ...dbRecord,
      attachmentUrl: 'https://res.cloudinary.com/demo/image/authenticated/delete.pdf',
      attachmentPublicId: 'pet-health-tracker/health-records/delete',
    };
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue(existing);
    prismaMock.healthRecord.delete.mockResolvedValue(existing);

    await deleteHealthRecord('pet-1', 'user-1', 'hr-1');

    expect(prismaMock.healthRecord.delete).toHaveBeenCalledWith({
      where: { id: 'hr-1', petId: 'pet-1', pet: { userId: 'user-1' } },
    });
    expect(cloudinaryMock.deleteFile).toHaveBeenCalledWith(
      'pet-health-tracker/health-records/delete',
      'authenticated'
    );
    expect(
      prismaMock.healthRecord.delete.mock.invocationCallOrder[0]
    ).toBeLessThan(cloudinaryMock.deleteFile.mock.invocationCallOrder[0]);
  });

  it('convierte P2025 en 404 al eliminar', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue(dbRecord);
    prismaMock.healthRecord.delete.mockRejectedValue({ code: 'P2025' });

    await expect(
      deleteHealthRecord('pet-1', 'user-1', 'hr-1')
    ).rejects.toMatchObject({
      statusCode: 404,
      code: 'HEALTH_RECORD_NOT_FOUND',
    });
    expect(cloudinaryMock.deleteFile).not.toHaveBeenCalled();
  });

  it('genera una URL firmada para el adjunto del dueño', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue({
      ...dbRecord,
      attachmentUrl:
        'https://res.cloudinary.com/demo/image/authenticated/cartilla.pdf',
      attachmentPublicId: 'pet-health-tracker/health-records/cartilla',
    });

    const url = await getHealthRecordAttachment('pet-1', 'user-1', 'hr-1');

    expect(url).toBe('https://res.cloudinary.com/demo/signed-url');
    expect(cloudinaryMock.generateSignedUrl).toHaveBeenCalledWith(
      'pet-health-tracker/health-records/cartilla',
      'pdf'
    );
  });

  it('lanza 404 ATTACHMENT_NOT_FOUND si el registro no tiene adjunto', async () => {
    prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
    prismaMock.healthRecord.findFirst.mockResolvedValue(dbRecord);

    await expect(
      getHealthRecordAttachment('pet-1', 'user-1', 'hr-1')
    ).rejects.toMatchObject({ statusCode: 404, code: 'ATTACHMENT_NOT_FOUND' });
  });
});
