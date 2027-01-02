import { beforeEach, describe, expect, it, vi } from 'vitest';

import request from 'supertest';

const { prismaMock, getCareAlertsMock } = vi.hoisted(() => ({
  prismaMock: {
    user: {
      findUnique: vi.fn(),
    },
    notification: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      createMany: vi.fn(),
      updateMany: vi.fn(),
      count: vi.fn(),
    },
    $transaction: vi.fn(),
  },
  getCareAlertsMock: vi.fn(),
}));

vi.mock('../src/config/database.js', () => ({
  prisma: prismaMock,
}));

vi.mock('../src/modules/events/alerts.service.js', () => ({
  getCareAlerts: getCareAlertsMock,
}));

vi.mock('../src/services/cloudinary.service.js', () => ({
  uploadFile: vi.fn(),
  deleteFile: vi.fn(),
  generateSignedUrl: vi.fn(),
}));

import app from '../src/app.js';
import { signAuthToken } from '../src/utils/jwt.js';
import type { CareAlert } from '../src/modules/events/events.types.js';

const BASE_URL = '/api/v1/notifications';

const userId = 'user-1';
const petId = '22222222-2222-4222-8222-222222222222';
const notificationId = '33333333-3333-4333-8333-333333333333';

const auth = {
  Authorization: `Bearer ${signAuthToken(userId, 0)}`,
};

const alert: CareAlert = {
  id: 'health-record:record-1:2026-12-30',
  alertId: 'alert:health-record:record-1:2026-12-30',
  category: 'VACCINE',
  source: 'HEALTH_RECORD',
  sourceId: 'record-1',
  petId,
  petName: 'Luna',
  title: 'Vacuna anual',
  description: null,
  dueDate: '2026-12-30T00:00:00.000Z',
  allDay: true,
  isRecurring: false,
  status: null,
  metadata: {},
  alertStatus: 'UPCOMING',
  isOverdue: false,
  urgency: 'LOW',
  daysUntilDue: 1,
};

const notification = {
  id: notificationId,
  userId,
  petId,
  eventKey: alert.alertId,
  type: alert.category,
  alertStatus: alert.alertStatus,
  title: 'Recordatorio de vacunación',
  message: 'Luna: Vacuna anual. Tenés un próximo evento de cuidado.',
  relatedResourceId: alert.sourceId,
  dueAt: new Date(alert.dueDate),
  allDay: true,
  readAt: null,
  createdAt: new Date('2026-12-29T12:00:00.000Z'),
  pet: {
    name: 'Luna',
  },
};

describe('Notifications API', () => {
  beforeEach(() => {
    vi.resetAllMocks();

    prismaMock.user.findUnique.mockResolvedValue({ tokenVersion: 0 });

    getCareAlertsMock.mockResolvedValue([]);

    prismaMock.notification.findMany.mockResolvedValue([]);
    prismaMock.notification.findFirst.mockResolvedValue(null);
    prismaMock.notification.count.mockResolvedValue(0);

    prismaMock.notification.createMany.mockResolvedValue({
      count: 1,
    });

    prismaMock.notification.updateMany.mockResolvedValue({
      count: 0,
    });

    prismaMock.$transaction.mockImplementation(
      (operations: Promise<unknown>[]) => Promise.all(operations)
    );
  });

  it('should require authentication', async () => {
    const response = await request(app).get(BASE_URL);

    expect(response.status).toBe(401);
  });

  it.each([
    { page: 0 },
    { limit: 101 },
    { petId: 'invalid-uuid' },
    { type: 'INVALID' },
    { alertStatus: 'INVALID' },
    { read: 'invalid' },
    { timezone: 'Invalid/Timezone' },
  ])('should reject invalid query %j', async (query) => {
    const response = await request(app).get(BASE_URL).set(auth).query(query);

    expect(response.status).toBe(400);
  });

  it('should return an empty paginated list', async () => {
    const response = await request(app).get(BASE_URL).set(auth);

    expect(response.status).toBe(200);

    expect(response.body).toEqual({
      data: [],
      pagination: {
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
      },
    });
  });

  it('should generate notifications from care alerts', async () => {
    getCareAlertsMock.mockResolvedValue([alert]);

    prismaMock.notification.findMany
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([notification]);

    prismaMock.notification.count.mockResolvedValue(1);

    const response = await request(app).get(BASE_URL).set(auth);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);

    expect(prismaMock.notification.createMany).toHaveBeenCalledWith({
      data: [
        expect.objectContaining({
          userId,
          petId,
          eventKey: alert.alertId,
          type: 'VACCINE',
        }),
      ],
      skipDuplicates: true,
    });
  });

  it('should not create duplicate notifications', async () => {
    getCareAlertsMock.mockResolvedValue([alert]);

    prismaMock.notification.findMany
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([notification])
      .mockResolvedValueOnce([notification])
      .mockResolvedValueOnce([notification]);

    await request(app).get(BASE_URL).set(auth);
    await request(app).get(BASE_URL).set(auth);

    expect(prismaMock.notification.createMany).toHaveBeenCalledTimes(1);
  });

  it('should update an overdue notification without resetting readAt', async () => {
    getCareAlertsMock.mockResolvedValue([
      {
        ...alert,
        alertStatus: 'OVERDUE',
        isOverdue: true,
        urgency: 'HIGH',
      },
    ]);

    prismaMock.notification.findMany.mockResolvedValueOnce([
      {
        ...notification,
        readAt: new Date(),
      },
    ]);

    const response = await request(app).get(BASE_URL).set(auth);

    expect(response.status).toBe(200);

    expect(prismaMock.notification.updateMany).toHaveBeenCalledWith({
      where: {
        userId,
        eventKey: alert.alertId,
      },
      data: expect.objectContaining({
        alertStatus: 'OVERDUE',
      }),
    });

    const updateData = prismaMock.notification.updateMany.mock.calls[0][0].data;

    expect(updateData).not.toHaveProperty('readAt');
  });

  it('should filter and paginate notifications', async () => {
    const response = await request(app).get(BASE_URL).set(auth).query({
      petId,
      type: 'VACCINE',
      read: 'false',
      page: 2,
      limit: 5,
    });

    expect(response.status).toBe(200);

    expect(prismaMock.notification.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId,
          petId,
          type: 'VACCINE',
          readAt: null,
        }),
        skip: 5,
        take: 5,
      })
    );
  });

  it('should exclude notifications for inactive events', async () => {
    getCareAlertsMock.mockResolvedValue([]);

    const response = await request(app).get(BASE_URL).set(auth);

    expect(response.status).toBe(200);

    expect(prismaMock.notification.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId,
          eventKey: {
            in: [],
          },
        },
      })
    );
  });

  it('should return the unread notification count', async () => {
    getCareAlertsMock.mockResolvedValue([alert]);

    prismaMock.notification.findMany.mockResolvedValue([notification]);

    prismaMock.notification.count.mockResolvedValue(1);

    const response = await request(app)
      .get(`${BASE_URL}/unread-count`)
      .set(auth);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ unreadCount: 1 });

    expect(prismaMock.notification.count).toHaveBeenCalledWith({
      where: {
        userId,
        eventKey: {
          in: [alert.alertId],
        },
        readAt: null,
      },
    });
  });

  it('should mark a notification as read', async () => {
    prismaMock.notification.updateMany.mockResolvedValue({
      count: 1,
    });

    prismaMock.notification.findFirst.mockResolvedValue({
      ...notification,
      readAt: new Date(),
    });

    const response = await request(app)
      .put(`${BASE_URL}/${notificationId}/read`)
      .set(auth);

    expect(response.status).toBe(200);
    expect(response.body.readAt).not.toBeNull();

    expect(prismaMock.notification.updateMany).toHaveBeenCalledWith({
      where: {
        id: notificationId,
        userId,
        readAt: null,
      },
      data: {
        readAt: expect.any(Date),
      },
    });
  });

  it('should reject an invalid notification UUID', async () => {
    const response = await request(app)
      .put(`${BASE_URL}/invalid-id/read`)
      .set(auth);

    expect(response.status).toBe(400);
  });

  it('should reject access to another user notification', async () => {
    const response = await request(app)
      .put(`${BASE_URL}/${notificationId}/read`)
      .set(auth);

    expect(response.status).toBe(404);

    expect(prismaMock.notification.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: notificationId,
          userId,
        },
      })
    );
  });

  it('should mark all active notifications as read', async () => {
    getCareAlertsMock.mockResolvedValue([alert]);

    prismaMock.notification.findMany.mockResolvedValue([notification]);

    prismaMock.notification.updateMany.mockResolvedValue({
      count: 1,
    });

    const response = await request(app).put(`${BASE_URL}/read-all`).set(auth);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ updatedCount: 1 });

    expect(prismaMock.notification.updateMany).toHaveBeenCalledWith({
      where: {
        userId,
        readAt: null,
        eventKey: {
          in: [alert.alertId],
        },
      },
      data: {
        readAt: expect.any(Date),
      },
    });
  });
});
