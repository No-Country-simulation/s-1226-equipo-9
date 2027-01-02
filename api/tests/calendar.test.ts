import { beforeEach, describe, expect, it, vi } from 'vitest';

import request from 'supertest';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    user: { findUnique: vi.fn() },
    pet: { findMany: vi.fn() },
    healthRecord: { findMany: vi.fn() },
    appointment: { findMany: vi.fn() },
    nutritionPlan: { findMany: vi.fn() },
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

const BASE_URL = '/api/v1/calendar';

const userId = 'user-1';
const petId = '22222222-2222-4222-8222-222222222222';

const auth = {
  Authorization: `Bearer ${signAuthToken(userId, 0)}`,
};

const validQuery = {
  startDate: '2026-12-28',
  endDate: '2026-12-28',
};

describe('Calendar API', () => {
  beforeEach(() => {
    vi.resetAllMocks();

    prismaMock.user.findUnique.mockResolvedValue({ tokenVersion: 0 });
    prismaMock.pet.findMany.mockResolvedValue([{ id: petId, name: 'Luna' }]);

    prismaMock.healthRecord.findMany.mockResolvedValue([]);
    prismaMock.appointment.findMany.mockResolvedValue([]);
    prismaMock.nutritionPlan.findMany.mockResolvedValue([]);
  });

  it('should require authentication', async () => {
    const response = await request(app).get(BASE_URL).query(validQuery);

    expect(response.status).toBe(401);
  });

  it('should reject missing dates', async () => {
    const response = await request(app).get(BASE_URL).set(auth);

    expect(response.status).toBe(400);
  });

  it.each([
    { startDate: 'invalid' },
    { endDate: '2026-12-01' },
    { type: 'INVALID' },
    { petId: 'invalid-uuid' },
    { endDate: '2027-06-01' },
    { timezone: 'Invalid/Timezone' },
  ])('should reject invalid query %j', async (query) => {
    const response = await request(app)
      .get(BASE_URL)
      .set(auth)
      .query({
        ...validQuery,
        ...query,
      });

    expect(response.status).toBe(400);
  });

  it('should return an empty array when no events exist', async () => {
    const response = await request(app)
      .get(BASE_URL)
      .set(auth)
      .query(validQuery);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it('should include and sort medical, veterinary and nutrition events', async () => {
    prismaMock.healthRecord.findMany.mockResolvedValue([
      {
        id: 'hr-1',
        petId,
        type: 'VACCINE',
        title: 'Vacuna anual',
        nextDueDate: new Date('2026-12-28T00:00:00.000Z'),
        visitReason: null,
        dosage: null,
        notes: null,
      },
    ]);

    prismaMock.appointment.findMany.mockResolvedValue([
      {
        id: 'appointment-1',
        petId,
        title: 'Control veterinario',
        scheduledAt: new Date('2026-12-28T22:30:00.000Z'),
        status: 'PENDING',
        notes: null,
        professionalId: null,
        professional: null,
        professionalSnapshot: null,
        healthRecordId: null,
      },
    ]);

    prismaMock.nutritionPlan.findMany.mockResolvedValue([
      {
        id: 'nutrition-1',
        petId,
        dietType: 'BALANCED',
        foodDescription: 'Alimento balanceado',
        portionGrams: 150,
        feedingTimes: ['09:00'],
        reminderActive: true,
      },
    ]);

    const response = await request(app)
      .get(BASE_URL)
      .set(auth)
      .query(validQuery);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(3);

    expect(response.body.map((event: { type: string }) => event.type)).toEqual([
      'MEDICAL',
      'NUTRITION',
      'VETERINARY',
    ]);

    expect(response.body[2]).toMatchObject({
      category: 'APPOINTMENT',
      status: 'PENDING',
      date: '2026-12-28T22:30:00.000Z',
    });
  });

  it('should filter events by type', async () => {
    prismaMock.healthRecord.findMany.mockResolvedValue([
      {
        id: 'hr-1',
        petId,
        type: 'VACCINE',
        title: 'Vacuna anual',
        nextDueDate: new Date('2026-12-28T00:00:00.000Z'),
        visitReason: null,
        dosage: null,
        notes: null,
      },
    ]);

    const response = await request(app)
      .get(BASE_URL)
      .set(auth)
      .query({
        ...validQuery,
        type: 'NUTRITION',
      });

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it('should only query pets owned by the authenticated user', async () => {
    prismaMock.pet.findMany.mockResolvedValue([]);

    const response = await request(app)
      .get(BASE_URL)
      .set(auth)
      .query({
        ...validQuery,
        petId,
      });

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);

    expect(prismaMock.pet.findMany).toHaveBeenCalledWith({
      where: {
        userId,
        id: petId,
      },
      select: {
        id: true,
        name: true,
      },
    });

    expect(prismaMock.healthRecord.findMany).not.toHaveBeenCalled();
  });

  it('should include late nutrition reminders in the local calendar day', async () => {
    prismaMock.nutritionPlan.findMany.mockResolvedValue([
      {
        id: 'nutrition-1',
        petId,
        dietType: 'BALANCED',
        foodDescription: 'Croquetas',
        portionGrams: 150,
        feedingTimes: ['00:00', '23:30'],
        reminderActive: true,
      },
    ]);

    const response = await request(app)
      .get(BASE_URL)
      .set(auth)
      .query({
        ...validQuery,
        timezone: 'America/Argentina/Buenos_Aires',
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);

    expect(response.body.map((event: { date: string }) => event.date)).toEqual([
      '2026-12-28T03:00:00.000Z',
      '2026-12-29T02:30:00.000Z',
    ]);
  });
});
