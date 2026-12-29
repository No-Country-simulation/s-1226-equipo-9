import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    pet: { findMany: vi.fn() },
    healthRecord: { findMany: vi.fn() },
    appointment: { findMany: vi.fn() },
    nutritionPlan: { findMany: vi.fn() },
  },
}));

vi.mock('../src/config/database.js', () => ({
  prisma: prismaMock,
}));

import { getCareEvents } from '../src/modules/events/events.service.js';

const pet = { id: 'pet-1', name: 'Luna' };

describe('events.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.pet.findMany.mockResolvedValue([pet]);
    prismaMock.healthRecord.findMany.mockResolvedValue([]);
    prismaMock.appointment.findMany.mockResolvedValue([]);
    prismaMock.nutritionPlan.findMany.mockResolvedValue([]);
  });

  it('devuelve eventos de próximas vacunas, desparasitaciones y seguimientos', async () => {
    prismaMock.healthRecord.findMany.mockResolvedValue([
      {
        id: 'hr-1',
        petId: 'pet-1',
        type: 'VACCINE',
        title: 'Trivalente felina',
        visitReason: null,
        dosage: null,
        nextDueDate: new Date('2026-12-23T00:00:00.000Z'),
        notes: null,
      },
      {
        id: 'hr-2',
        petId: 'pet-1',
        type: 'DEWORMING',
        title: 'Drontal Plus',
        visitReason: null,
        dosage: '1 comprimido',
        nextDueDate: new Date('2026-12-24T00:00:00.000Z'),
        notes: null,
      },
      {
        id: 'hr-3',
        petId: 'pet-1',
        type: 'VET_VISIT',
        title: 'Control post-esterilización',
        visitReason: 'FOLLOW_UP',
        dosage: null,
        nextDueDate: new Date('2026-12-25T00:00:00.000Z'),
        notes: 'Control',
      },
      {
        id: 'hr-4',
        petId: 'pet-1',
        type: 'VACCINE',
        title: 'Sin próxima fecha',
        visitReason: null,
        dosage: null,
        nextDueDate: null,
        notes: null,
      },
      {
        id: 'hr-5',
        petId: 'pet-1',
        type: 'VACCINE',
        title: 'Fuera de rango',
        visitReason: null,
        dosage: null,
        nextDueDate: new Date('2027-02-01T00:00:00.000Z'),
        notes: null,
      },
    ]);

    const events = await getCareEvents('user-1', {
      from: '2026-12-21',
      to: '2026-12-31',
    });

    expect(events).toHaveLength(3);
    expect(events.map((e) => e.category)).toEqual([
      'VACCINE',
      'DEWORMING',
      'VET_FOLLOW_UP',
    ]);
    expect(events[0]).toMatchObject({
      id: 'health-record:hr-1:2026-12-23',
      petId: 'pet-1',
      petName: 'Luna',
      allDay: true,
      source: 'HEALTH_RECORD',
      status: null,
    });
    expect(events[2].metadata).toMatchObject({
      healthRecordType: 'VET_VISIT',
      visitReason: 'FOLLOW_UP',
    });

    expect(prismaMock.pet.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      select: { id: true, name: true },
    });
  });

  it('incluye turnos PENDING/RESCHEDULED y excluye CANCELLED/COMPLETED y fuera de rango', async () => {
    prismaMock.appointment.findMany.mockResolvedValue([
      {
        id: 'ap-1',
        petId: 'pet-1',
        title: 'Control anual',
        scheduledAt: new Date('2026-12-22T15:00:00.000Z'),
        status: 'PENDING',
        notes: 'Llevar cartilla',
        professionalId: 'prof-1',
        professionalSnapshot: null,
        healthRecordId: null,
        professional: {
          name: 'Clínica Huellitas',
          type: 'CLINIC',
          phone: '123',
          address: 'Calle 1',
        },
      },
      {
        id: 'ap-2',
        petId: 'pet-1',
        title: 'Reprogramado',
        scheduledAt: new Date('2026-12-26T10:00:00.000Z'),
        status: 'RESCHEDULED',
        notes: null,
        professionalId: null,
        professionalSnapshot: { name: 'Snapshot', type: 'CLINIC' },
        healthRecordId: null,
        professional: null,
      },
      {
        id: 'ap-3',
        petId: 'pet-1',
        title: 'Cancelado',
        scheduledAt: new Date('2026-12-23T10:00:00.000Z'),
        status: 'CANCELLED',
        notes: null,
        professionalId: null,
        professionalSnapshot: null,
        healthRecordId: null,
        professional: null,
      },
      {
        id: 'ap-4',
        petId: 'pet-1',
        title: 'Completado',
        scheduledAt: new Date('2026-12-24T10:00:00.000Z'),
        status: 'COMPLETED',
        notes: null,
        professionalId: null,
        professionalSnapshot: null,
        healthRecordId: null,
        professional: null,
      },
      {
        id: 'ap-5',
        petId: 'pet-1',
        title: 'Fuera de rango',
        scheduledAt: new Date('2027-01-10T10:00:00.000Z'),
        status: 'PENDING',
        notes: null,
        professionalId: null,
        professionalSnapshot: null,
        healthRecordId: null,
        professional: null,
      },
    ]);

    const events = await getCareEvents('user-1', {
      from: '2026-12-21',
      to: '2026-12-31',
    });

    expect(events).toHaveLength(2);
    expect(events.every((e) => e.category === 'APPOINTMENT')).toBe(true);
    expect(events.map((e) => e.status)).toEqual(['PENDING', 'RESCHEDULED']);
    expect(events[0].id).toBe('appointment:ap-1:2026-12-22T15:00:00.000Z');
    expect(events[0].metadata).toMatchObject({
      professionalId: 'prof-1',
      professional: {
        name: 'Clínica Huellitas',
        type: 'CLINIC',
      },
    });

    expect(prismaMock.appointment.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          petId: { in: ['pet-1'] },
          status: { in: ['PENDING', 'RESCHEDULED'] },
        }),
      })
    );
  });

  it('genera eventos recurrentes de alimentación para planes activos', async () => {
    prismaMock.nutritionPlan.findMany.mockResolvedValue([
      {
        id: 'np-1',
        petId: 'pet-1',
        dietType: 'LOW_CARB',
        foodDescription: 'Croquetas',
        portionGrams: 180,
        feedingTimes: ['08:00', '20:00'],
        reminderActive: true,
      },
      {
        id: 'np-2',
        petId: 'pet-1',
        dietType: 'BALANCED',
        foodDescription: 'Inactivo',
        portionGrams: 100,
        feedingTimes: ['09:00'],
        reminderActive: false,
      },
    ]);

    const events = await getCareEvents('user-1', {
      from: '2026-12-21T00:00:00.000Z',
      to: '2026-12-22T23:59:59.999Z',
      timezone: 'UTC',
    });

    expect(events).toHaveLength(4);
    expect(events.every((e) => e.category === 'NUTRITION')).toBe(true);
    expect(events.every((e) => e.isRecurring)).toBe(true);
    expect(events.map((e) => e.dueDate)).toEqual([
      '2026-12-21T08:00:00.000Z',
      '2026-12-21T20:00:00.000Z',
      '2026-12-22T08:00:00.000Z',
      '2026-12-22T20:00:00.000Z',
    ]);
    expect(events[0].id).toBe('nutrition:np-1:2026-12-21:08:00');
  });

  it('no duplica eventos si feedingTimes repite la misma hora', async () => {
    prismaMock.nutritionPlan.findMany.mockResolvedValue([
      {
        id: 'np-1',
        petId: 'pet-1',
        dietType: 'BALANCED',
        foodDescription: 'Croquetas',
        portionGrams: null,
        feedingTimes: ['08:00', '08:00', '20:00'],
        reminderActive: true,
      },
    ]);

    const events = await getCareEvents('user-1', {
      from: '2026-12-21T00:00:00.000Z',
      to: '2026-12-21T23:59:59.999Z',
      timezone: 'UTC',
    });

    expect(events).toHaveLength(2);
    expect(new Set(events.map((e) => e.id)).size).toBe(2);
  });

  it('convierte feedingTimes locales a UTC según timezone', async () => {
    prismaMock.nutritionPlan.findMany.mockResolvedValue([
      {
        id: 'np-1',
        petId: 'pet-1',
        dietType: 'BALANCED',
        foodDescription: 'Croquetas',
        portionGrams: null,
        feedingTimes: ['08:00'],
        reminderActive: true,
      },
    ]);

    const events = await getCareEvents('user-1', {
      from: '2026-12-21T00:00:00.000Z',
      to: '2026-12-22T00:00:00.000Z',
      timezone: 'America/Argentina/Buenos_Aires',
    });

    expect(events).toHaveLength(1);
    expect(events[0].dueDate).toBe('2026-12-21T11:00:00.000Z');
  });

  it('filtra por category', async () => {
    prismaMock.healthRecord.findMany.mockResolvedValue([
      {
        id: 'hr-1',
        petId: 'pet-1',
        type: 'VACCINE',
        title: 'Vacuna',
        visitReason: null,
        dosage: null,
        nextDueDate: new Date('2026-12-23T00:00:00.000Z'),
        notes: null,
      },
      {
        id: 'hr-2',
        petId: 'pet-1',
        type: 'DEWORMING',
        title: 'Desparasitación',
        visitReason: null,
        dosage: null,
        nextDueDate: new Date('2026-12-24T00:00:00.000Z'),
        notes: null,
      },
    ]);

    const events = await getCareEvents('user-1', {
      from: '2026-12-21',
      to: '2026-12-31',
      category: 'VACCINE',
    });

    expect(events).toHaveLength(1);
    expect(events[0].category).toBe('VACCINE');
  });

  it('no consulta recursos si el usuario no tiene mascotas', async () => {
    prismaMock.pet.findMany.mockResolvedValue([]);

    const events = await getCareEvents('user-1', {
      from: '2026-12-21',
      to: '2026-12-31',
    });

    expect(events).toEqual([]);
    expect(prismaMock.healthRecord.findMany).not.toHaveBeenCalled();
    expect(prismaMock.appointment.findMany).not.toHaveBeenCalled();
    expect(prismaMock.nutritionPlan.findMany).not.toHaveBeenCalled();
  });
  it('should include nutrition reminders throughout the local calendar day', async () => {
    prismaMock.nutritionPlan.findMany.mockResolvedValue([
      {
        id: 'np-1',
        petId: 'pet-1',
        dietType: 'BALANCED',
        foodDescription: 'Croquetas',
        portionGrams: 150,
        feedingTimes: ['00:00', '23:30'],
        reminderActive: true,
      },
    ]);

    const events = await getCareEvents('user-1', {
      from: '2026-12-28',
      to: '2026-12-28',
      timezone: 'America/Argentina/Buenos_Aires',
    });

    expect(events).toHaveLength(2);

    expect(events.map((event) => event.dueDate)).toEqual([
      '2026-12-28T03:00:00.000Z',
      '2026-12-29T02:30:00.000Z',
    ]);
  });

  it('should respect local dates for all-day medical events', async () => {
    prismaMock.healthRecord.findMany.mockResolvedValue([
      {
        id: 'hr-1',
        petId: 'pet-1',
        type: 'VACCINE',
        title: 'Vacuna anual',
        nextDueDate: new Date('2026-12-28T00:00:00.000Z'),
        visitReason: null,
        dosage: null,
        notes: null,
      },
    ]);

    const events = await getCareEvents('user-1', {
      from: '2026-12-29T01:00:00.000Z',
      to: '2026-12-29T02:00:00.000Z',
      timezone: 'America/Argentina/Buenos_Aires',
    });

    expect(events).toHaveLength(1);
    expect(events[0].category).toBe('VACCINE');
    expect(events[0].allDay).toBe(true);
  });
});
