import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { getCareEventsMock } = vi.hoisted(() => ({
  getCareEventsMock: vi.fn(),
}));

vi.mock('../src/modules/events/events.service.js', () => ({
  getCareEvents: getCareEventsMock,
}));

import {
  getCareAlerts,
  getDashboardAlerts,
} from '../src/modules/events/alerts.service.js';
import type { CareEvent } from '../src/modules/events/events.types.js';

const makeEvent = (overrides: Partial<CareEvent>): CareEvent => ({
  id: 'health-record:hr-1:2026-12-31',
  category: 'VACCINE',
  source: 'HEALTH_RECORD',
  sourceId: 'hr-1',
  petId: 'pet-1',
  petName: 'Luna',
  title: 'Vacuna',
  description: null,
  dueDate: '2026-12-31T00:00:00.000Z',
  allDay: true,
  isRecurring: false,
  status: null,
  metadata: {},
  ...overrides,
});

describe('alerts.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-28T15:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('consulta próximos 7 días y vencidos de los últimos 30 días reutilizando getCareEvents', async () => {
    getCareEventsMock.mockResolvedValue([]);

    await getCareAlerts('user-1');

    expect(getCareEventsMock).toHaveBeenCalledTimes(2);
    expect(getCareEventsMock).toHaveBeenNthCalledWith(1, 'user-1', {
      petId: undefined,
      category: undefined,
      timezone: 'UTC',
      from: '2026-12-28T15:00:00.000Z',
      to: '2027-01-04T15:00:00.000Z',
    });
    expect(getCareEventsMock).toHaveBeenNthCalledWith(2, 'user-1', {
      petId: undefined,
      category: undefined,
      timezone: 'UTC',
      from: '2026-11-28T15:00:00.000Z',
      to: '2026-12-28T15:00:00.000Z',
    });
  });

  it('clasifica próximos y vencidos, excluye nutrición vencida y ordena por relevancia y fecha', async () => {
    getCareEventsMock
      .mockResolvedValueOnce([
        makeEvent({
          id: 'health-record:hr-future:2026-12-31',
          dueDate: '2026-12-31T00:00:00.000Z',
        }),
        makeEvent({
          id: 'health-record:hr-today:2026-12-28',
          dueDate: '2026-12-28T00:00:00.000Z',
        }),
        makeEvent({
          id: 'nutrition:np-1:2026-12-28:19:30',
          category: 'NUTRITION',
          source: 'NUTRITION_PLAN',
          dueDate: '2026-12-28T19:30:00.000Z',
          allDay: false,
          isRecurring: true,
        }),
      ])
      .mockResolvedValueOnce([
        makeEvent({
          id: 'health-record:hr-overdue:2026-12-20',
          dueDate: '2026-12-20T00:00:00.000Z',
        }),
        makeEvent({
          id: 'appointment:ap-overdue:2026-12-27T10:00:00.000Z',
          category: 'APPOINTMENT',
          source: 'APPOINTMENT',
          dueDate: '2026-12-27T10:00:00.000Z',
          allDay: false,
          status: 'PENDING',
        }),
        makeEvent({
          id: 'nutrition:np-1:2026-12-27:07:30',
          category: 'NUTRITION',
          source: 'NUTRITION_PLAN',
          dueDate: '2026-12-27T07:30:00.000Z',
          allDay: false,
          isRecurring: true,
        }),
      ]);

    const alerts = await getCareAlerts('user-1');

    // Nutrición vencida excluida
    expect(
      alerts.find((a) => a.category === 'NUTRITION' && a.isOverdue)
    ).toBeUndefined();

    expect(alerts.map((a) => a.id)).toEqual([
      'health-record:hr-overdue:2026-12-20',
      'appointment:ap-overdue:2026-12-27T10:00:00.000Z',
      'health-record:hr-today:2026-12-28',
      'nutrition:np-1:2026-12-28:19:30',
      'health-record:hr-future:2026-12-31',
    ]);

    const first = alerts[0];
    expect(first).toMatchObject({
      alertStatus: 'OVERDUE',
      isOverdue: true,
      urgency: 'HIGH',
    });
    expect(first.alertId).toBe(`alert:${first.id}`);

    expect(alerts[2]).toMatchObject({
      alertStatus: 'UPCOMING',
      isOverdue: false,
      urgency: 'MEDIUM',
      daysUntilDue: 0,
    });

    expect(alerts[4]).toMatchObject({
      alertStatus: 'UPCOMING',
      urgency: 'LOW',
      daysUntilDue: 3,
    });
  });

  it('excluye defensivamente turnos CANCELLED y COMPLETED', async () => {
    getCareEventsMock
      .mockResolvedValueOnce([
        makeEvent({
          id: 'appointment:ap-cancelled',
          category: 'APPOINTMENT',
          source: 'APPOINTMENT',
          status: 'CANCELLED',
          dueDate: '2026-12-30T10:00:00.000Z',
          allDay: false,
        }),
        makeEvent({
          id: 'appointment:ap-completed',
          category: 'APPOINTMENT',
          source: 'APPOINTMENT',
          status: 'COMPLETED',
          dueDate: '2026-12-30T11:00:00.000Z',
          allDay: false,
        }),
        makeEvent({
          id: 'appointment:ap-pending',
          category: 'APPOINTMENT',
          source: 'APPOINTMENT',
          status: 'PENDING',
          dueDate: '2026-12-30T12:00:00.000Z',
          allDay: false,
        }),
      ])
      .mockResolvedValueOnce([]);

    const alerts = await getCareAlerts('user-1');

    expect(alerts).toHaveLength(1);
    expect(alerts[0].id).toBe('appointment:ap-pending');
  });

  it('no duplica alertas si el mismo evento aparece en ambas consultas', async () => {
    const duplicate = makeEvent({
      id: 'health-record:hr-today:2026-12-28',
      dueDate: '2026-12-28T00:00:00.000Z',
    });

    getCareEventsMock
      .mockResolvedValueOnce([duplicate])
      .mockResolvedValueOnce([duplicate]);

    const alerts = await getCareAlerts('user-1');

    expect(alerts).toHaveLength(1);
    expect(alerts[0].alertStatus).toBe('UPCOMING');
  });

  it('respeta zona horaria para eventos allDay del día actual local', async () => {
    // 2026-12-28 02:00 UTC => en America/Lima es 2026-12-27 21:00
    vi.setSystemTime(new Date('2026-12-28T02:00:00.000Z'));

    getCareEventsMock.mockResolvedValueOnce([]).mockResolvedValueOnce([
      makeEvent({
        id: 'health-record:hr-today-lima:2026-12-27',
        dueDate: '2026-12-27T00:00:00.000Z',
        allDay: true,
      }),
    ]);

    const alerts = await getCareAlerts('user-1', {
      timezone: 'America/Lima',
      overdueLookbackDays: 30,
    });

    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toMatchObject({
      alertStatus: 'UPCOMING',
      isOverdue: false,
      daysUntilDue: 0,
      urgency: 'MEDIUM',
    });
  });

  it('aplica el límite después de ordenar por relevancia y fecha', async () => {
    getCareEventsMock
      .mockResolvedValueOnce([
        makeEvent({
          id: 'health-record:hr-future-2:2027-01-02',
          dueDate: '2027-01-02T00:00:00.000Z',
        }),
        makeEvent({
          id: 'health-record:hr-future-1:2026-12-30',
          dueDate: '2026-12-30T00:00:00.000Z',
        }),
      ])
      .mockResolvedValueOnce([
        makeEvent({
          id: 'health-record:hr-overdue:2026-12-26',
          dueDate: '2026-12-26T00:00:00.000Z',
        }),
      ]);

    const alerts = await getCareAlerts('user-1', { limit: 2 });

    expect(alerts).toHaveLength(2);
    expect(alerts.map((a) => a.id)).toEqual([
      'health-record:hr-overdue:2026-12-26',
      'health-record:hr-future-1:2026-12-30',
    ]);
  });

  it('propaga filtros opcionales (petId, category, days, timezone) a getCareEvents', async () => {
    getCareEventsMock.mockResolvedValue([]);

    await getCareAlerts('user-1', {
      petId: 'pet-1',
      category: 'APPOINTMENT',
      days: 10,
      overdueLookbackDays: 15,
      timezone: 'America/Argentina/Buenos_Aires',
    });

    expect(getCareEventsMock).toHaveBeenNthCalledWith(
      1,
      'user-1',
      expect.objectContaining({
        petId: 'pet-1',
        category: 'APPOINTMENT',
        timezone: 'America/Argentina/Buenos_Aires',
        from: '2026-12-28T15:00:00.000Z',
        to: '2027-01-07T15:00:00.000Z',
      })
    );
    expect(getCareEventsMock).toHaveBeenNthCalledWith(
      2,
      'user-1',
      expect.objectContaining({
        petId: 'pet-1',
        category: 'APPOINTMENT',
        timezone: 'America/Argentina/Buenos_Aires',
        from: '2026-12-13T15:00:00.000Z',
        to: '2026-12-28T15:00:00.000Z',
      })
    );
  });

  it('rechaza timezone inválido con 400', async () => {
    await expect(
      getCareAlerts('user-1', { timezone: 'No/Existe' })
    ).rejects.toMatchObject({ statusCode: 400, code: 'VALIDATION_ERROR' });
  });

  it('getDashboardAlerts delega con 7 días por defecto', async () => {
    getCareEventsMock.mockResolvedValue([]);

    await getDashboardAlerts('user-1', { timezone: 'UTC' });

    expect(getCareEventsMock).toHaveBeenNthCalledWith(
      1,
      'user-1',
      expect.objectContaining({
        from: '2026-12-28T15:00:00.000Z',
        to: '2027-01-04T15:00:00.000Z',
      })
    );
  });
  it('should calculate days until due using the local calendar date', async () => {
    vi.setSystemTime(new Date('2026-12-29T02:30:00.000Z'));

    getCareEventsMock
      .mockResolvedValueOnce([
        makeEvent({
          id: 'appointment-tomorrow',
          category: 'APPOINTMENT',
          source: 'APPOINTMENT',
          dueDate: '2026-12-29T11:00:00.000Z',
          allDay: false,
          status: 'PENDING',
        }),
      ])
      .mockResolvedValueOnce([
        makeEvent({
          id: 'appointment-overdue-today',
          category: 'APPOINTMENT',
          source: 'APPOINTMENT',
          dueDate: '2026-12-29T02:00:00.000Z',
          allDay: false,
          status: 'PENDING',
        }),
      ]);

    const alerts = await getCareAlerts('user-1', {
      timezone: 'America/Argentina/Buenos_Aires',
    });

    expect(alerts).toHaveLength(2);

    expect(
      alerts.find((alert) => alert.id === 'appointment-tomorrow')
    ).toMatchObject({
      alertStatus: 'UPCOMING',
      daysUntilDue: 1,
      isOverdue: false,
      urgency: 'LOW',
    });

    expect(
      alerts.find((alert) => alert.id === 'appointment-overdue-today')
    ).toMatchObject({
      alertStatus: 'OVERDUE',
      daysUntilDue: 0,
      isOverdue: true,
      urgency: 'HIGH',
    });
  });
});
