import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock, getCareAlertsMock } = vi.hoisted(() => ({
  prismaMock: {
    pet: { count: vi.fn() },
  },
  getCareAlertsMock: vi.fn(),
}));

vi.mock('../src/config/database.js', () => ({
  prisma: prismaMock,
}));

vi.mock('../src/modules/events/alerts.service.js', () => ({
  getCareAlerts: getCareAlertsMock,
}));

import { getDashboardSummary } from '../src/modules/dashboard/dashboard.service.js';
import type { CareAlert } from '../src/modules/events/events.types.js';

const appointmentAlert: CareAlert = {
  id: 'appointment:ap-1:2026-12-30T15:00:00.000Z',
  alertId: 'alert:appointment:ap-1:2026-12-30T15:00:00.000Z',
  category: 'APPOINTMENT',
  source: 'APPOINTMENT',
  sourceId: 'ap-1',
  petId: 'pet-1',
  petName: 'Luna',
  title: 'Control anual',
  description: 'Llevar cartilla',
  dueDate: '2026-12-30T15:00:00.000Z',
  allDay: false,
  isRecurring: false,
  status: 'PENDING',
  alertStatus: 'UPCOMING',
  isOverdue: false,
  urgency: 'LOW',
  daysUntilDue: 1,
  metadata: {
    professionalId: 'prof-1',
    professional: {
      name: 'Clínica Huellitas',
      type: 'CLINIC',
      phone: '+54 11 5555-1234',
      address: 'Av. Siempre Viva 123',
    },
    healthRecordId: null,
  },
};

const vaccineAlert: CareAlert = {
  id: 'health-record:hr-1:2026-12-31',
  alertId: 'alert:health-record:hr-1:2026-12-31',
  category: 'VACCINE',
  source: 'HEALTH_RECORD',
  sourceId: 'hr-1',
  petId: 'pet-1',
  petName: 'Luna',
  title: 'Refuerzo Rabia',
  description: null,
  dueDate: '2026-12-31T00:00:00.000Z',
  allDay: true,
  isRecurring: false,
  status: null,
  alertStatus: 'UPCOMING',
  isOverdue: false,
  urgency: 'LOW',
  daysUntilDue: 3,
  metadata: {
    healthRecordType: 'VACCINE',
    visitReason: null,
    dosage: null,
  },
};

const overdueAppointmentAlert: CareAlert = {
  ...appointmentAlert,
  id: 'appointment:ap-2:2026-12-20T10:00:00.000Z',
  alertId: 'alert:appointment:ap-2:2026-12-20T10:00:00.000Z',
  sourceId: 'ap-2',
  title: 'Turno vencido',
  dueDate: '2026-12-20T10:00:00.000Z',
  alertStatus: 'OVERDUE',
  isOverdue: true,
  urgency: 'HIGH',
  daysUntilDue: -8,
};

const nutritionAlert: CareAlert = {
  id: 'nutrition:np-1:2026-12-29:07:30',
  alertId: 'alert:nutrition:np-1:2026-12-29:07:30',
  category: 'NUTRITION',
  source: 'NUTRITION_PLAN',
  sourceId: 'np-1',
  petId: 'pet-1',
  petName: 'Luna',
  title: 'Alimentación: Croquetas premium',
  description: 'Dieta BALANCED - 200 g',
  dueDate: '2026-12-29T07:30:00.000Z',
  allDay: false,
  isRecurring: true,
  status: null,
  alertStatus: 'UPCOMING',
  isOverdue: false,
  urgency: 'MEDIUM',
  daysUntilDue: 0,
  metadata: {
    dietType: 'BALANCED',
    portionGrams: 200,
    feedingTime: '07:30',
  },
};

describe('dashboard.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('devuelve totalPets y mapea alertas a recordatorios del dashboard', async () => {
    prismaMock.pet.count.mockResolvedValue(2);
    getCareAlertsMock.mockResolvedValue([appointmentAlert, vaccineAlert]);

    const result = await getDashboardSummary('user-1');

    expect(prismaMock.pet.count).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
    });
    expect(getCareAlertsMock).toHaveBeenCalledWith('user-1', {});
    expect(result.totalPets).toBe(2);
    expect(result.upcomingReminders).toHaveLength(2);

    expect(result.upcomingReminders[0]).toMatchObject({
      id: appointmentAlert.id,
      alertId: appointmentAlert.alertId,
      petId: 'pet-1',
      petName: 'Luna',
      type: 'APPOINTMENT',
      title: 'Control anual',
      dueDate: '2026-12-30T15:00:00.000Z',
      status: 'PENDING',
      alertStatus: 'UPCOMING',
      isOverdue: false,
      urgency: 'LOW',
      daysUntilDue: 1,
      actions: ['VIEW', 'COMPLETE', 'RESCHEDULE'],
    });
  });

  it('incluye profesional y acciones específicas para turnos', async () => {
    prismaMock.pet.count.mockResolvedValue(1);
    getCareAlertsMock.mockResolvedValue([appointmentAlert, vaccineAlert]);

    const result = await getDashboardSummary('user-1');

    expect(result.upcomingReminders[0].professionalId).toBe('prof-1');
    expect(result.upcomingReminders[0].professional).toEqual({
      name: 'Clínica Huellitas',
      type: 'CLINIC',
      phone: '+54 11 5555-1234',
      address: 'Av. Siempre Viva 123',
    });

    expect(result.upcomingReminders[1].professionalId).toBeNull();
    expect(result.upcomingReminders[1].professional).toBeNull();
    expect(result.upcomingReminders[1].actions).toEqual(['VIEW', 'COMPLETE']);
  });

  it('identifica turnos vencidos con acciones de reprogramación/cancelación', async () => {
    prismaMock.pet.count.mockResolvedValue(1);
    getCareAlertsMock.mockResolvedValue([overdueAppointmentAlert]);

    const result = await getDashboardSummary('user-1');

    expect(result.upcomingReminders[0]).toMatchObject({
      type: 'APPOINTMENT',
      alertStatus: 'OVERDUE',
      isOverdue: true,
      urgency: 'HIGH',
      daysUntilDue: -8,
      actions: ['VIEW', 'RESCHEDULE', 'CANCEL'],
    });
  });

  it('mapea recordatorios nutricionales con acción VIEW', async () => {
    prismaMock.pet.count.mockResolvedValue(1);
    getCareAlertsMock.mockResolvedValue([nutritionAlert]);

    const result = await getDashboardSummary('user-1');

    expect(result.upcomingReminders[0]).toMatchObject({
      type: 'NUTRITION',
      title: 'Alimentación: Croquetas premium',
      isRecurring: true,
      professional: null,
      professionalId: null,
      actions: ['VIEW'],
    });
  });

  it('no consulta alertas si el usuario no tiene mascotas', async () => {
    prismaMock.pet.count.mockResolvedValue(0);

    const result = await getDashboardSummary('user-1');

    expect(result).toEqual({
      totalPets: 0,
      upcomingReminders: [],
    });
    expect(getCareAlertsMock).not.toHaveBeenCalled();
  });

  it('devuelve lista vacía si tiene mascotas pero no hay alertas', async () => {
    prismaMock.pet.count.mockResolvedValue(1);
    getCareAlertsMock.mockResolvedValue([]);

    const result = await getDashboardSummary('user-1');

    expect(result).toEqual({
      totalPets: 1,
      upcomingReminders: [],
    });
    expect(getCareAlertsMock).toHaveBeenCalledTimes(1);
  });

  it('reenvía filtros opcionales a getCareAlerts', async () => {
    prismaMock.pet.count.mockResolvedValue(3);
    getCareAlertsMock.mockResolvedValue([]);

    await getDashboardSummary('user-1', {
      days: 14,
      overdueLookbackDays: 10,
      timezone: 'America/Lima',
      limit: 50,
    });

    expect(getCareAlertsMock).toHaveBeenCalledWith('user-1', {
      days: 14,
      overdueLookbackDays: 10,
      timezone: 'America/Lima',
      limit: 50,
    });
  });
});