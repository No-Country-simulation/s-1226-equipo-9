import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    user: {
      findUnique: vi.fn(),
    },
    pet: {
      findFirst: vi.fn(),
    },
    healthRecord: {
      findMany: vi.fn(),
    },
  },
}));

vi.mock('../src/config/database.js', () => ({
  prisma: prismaMock,
}));

vi.mock('../src/services/cloudinary.service.js', () => ({
  uploadFile: vi.fn(),
  deleteFile: vi.fn(),
  generateSignedUrl: vi.fn(),
}));

import app from '../src/app.js';
import { signAuthToken } from '../src/utils/jwt.js';

const USER_ID = 'user-1';
const PET_ID = '11111111-1111-4111-8111-111111111111';
const PET_URL = `/api/v1/pets/${PET_ID}/health-records`;
const auth = {
  Authorization: `Bearer ${signAuthToken(USER_ID, 0)}`,
};

const now = new Date('2026-12-21T10:00:00.000Z');

const record = {
  id: '22222222-2222-4222-8222-222222222222',
  petId: PET_ID,
  type: 'VACCINE' as const,
  title: 'Vacuna Séxtuple',
  visitReason: null,
  dosage: null,
  appliedDate: new Date('2026-12-21T00:00:00.000Z'),
  nextDueDate: new Date('2027-12-21T00:00:00.000Z'),
  notes: null,
  attachmentUrl: null,
  attachmentPublicId: null,
  createdAt: now,
  updatedAt: now,
};

describe('GET /pets/:petId/health-records filtros ([BE-018])', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.user.findUnique.mockResolvedValue({ tokenVersion: 0 });
    prismaMock.pet.findFirst.mockResolvedValue({ id: PET_ID });
    prismaMock.healthRecord.findMany.mockResolvedValue([record]);
  });

  it('aplica filtros combinados, orden cronológico y aislamiento del usuario', async () => {
    const res = await request(app)
      .get(PET_URL)
      .query({
        type: 'VACCINE',
        from: '2026-01-01',
        to: '2026-12-31',
        nextDueFrom: '2027-01-01',
        nextDueTo: '2027-12-31',
      })
      .set(auth);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].appliedDate).toBe('2026-12-21');
    expect(prismaMock.pet.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: PET_ID, userId: USER_ID },
      })
    );
    expect(prismaMock.healthRecord.findMany).toHaveBeenCalledWith({
      where: {
        petId: PET_ID,
        pet: { userId: USER_ID },
        type: 'VACCINE',
        appliedDate: {
          gte: new Date('2026-01-01T00:00:00.000Z'),
          lte: new Date('2026-12-31T00:00:00.000Z'),
        },
        nextDueDate: {
          gte: new Date('2027-01-01T00:00:00.000Z'),
          lte: new Date('2027-12-31T00:00:00.000Z'),
        },
      },
      orderBy: [{ appliedDate: 'desc' }, { createdAt: 'desc' }],
    });
  });

  it('mantiene el filtro por type sin rango de fechas', async () => {
    const res = await request(app)
      .get(PET_URL)
      .query({ type: 'DEWORMING' })
      .set(auth);

    expect(res.status).toBe(200);
    expect(prismaMock.healthRecord.findMany).toHaveBeenCalledWith({
      where: {
        petId: PET_ID,
        pet: { userId: USER_ID },
        type: 'DEWORMING',
      },
      orderBy: [{ appliedDate: 'desc' }, { createdAt: 'desc' }],
    });
  });

  it('devuelve 400 ante un rango de aplicación invertido', async () => {
    const res = await request(app)
      .get(PET_URL)
      .query({ from: '2026-12-31', to: '2026-01-01' })
      .set(auth);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'to' })])
    );
    expect(prismaMock.healthRecord.findMany).not.toHaveBeenCalled();
  });

  it('devuelve 400 ante un rango de vencimiento invertido', async () => {
    const res = await request(app)
      .get(PET_URL)
      .query({ nextDueFrom: '2026-12-31', nextDueTo: '2026-01-01' })
      .set(auth);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'nextDueTo' })])
    );
  });

  it('devuelve 400 ante una fecha inválida', async () => {
    const res = await request(app)
      .get(PET_URL)
      .query({ from: '2026-02-31' })
      .set(auth);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(prismaMock.healthRecord.findMany).not.toHaveBeenCalled();
  });

  it('devuelve 404 PET_NOT_FOUND si la mascota pertenece a otro usuario', async () => {
    prismaMock.pet.findFirst.mockResolvedValue(null);

    const res = await request(app)
      .get(PET_URL)
      .query({ from: '2026-01-01', to: '2026-12-31' })
      .set(auth);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('PET_NOT_FOUND');
    expect(prismaMock.healthRecord.findMany).not.toHaveBeenCalled();
  });

  it('devuelve 401 sin token', async () => {
    const res = await request(app).get(PET_URL);

    expect(res.status).toBe(401);
  });
});
