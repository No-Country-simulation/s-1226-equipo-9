import { beforeEach, describe, expect, it, vi } from 'vitest';

import request from 'supertest';

const { prismaMock, txMock } = vi.hoisted(() => {
  const txMock = {
    appointment: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },

    pet: {
      findFirst: vi.fn(),
    },

    professional: {
      findFirst: vi.fn(),
    },

    healthRecord: {
      create: vi.fn(),
    },
  };

  return {
    txMock,
    prismaMock: {
      ...txMock,
      user: {
        findUnique: vi.fn(),
      },
      $transaction: vi.fn(),
    },
  };
});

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

import { listUpcomingAppointments } from '../src/modules/appointments/appointments.service.js';

import { appointmentInclude } from '../src/modules/appointments/appointments.types.js';

const BASE_URL = '/api/v1/appointments';

const userId = 'user-1';

const appointmentId = '11111111-1111-4111-8111-111111111111';

const petId = '22222222-2222-4222-8222-222222222222';

const professionalId = '33333333-3333-4333-8333-333333333333';

const healthRecordId = '44444444-4444-4444-8444-444444444444';

const token = signAuthToken(userId, 0);

const auth = {
  Authorization: `Bearer ${token}`,
};

const futureDate = new Date(Date.now() + 7 * 86400000).toISOString();

const rescheduledDate = new Date(Date.now() + 8 * 86400000).toISOString();

const professional = {
  name: 'Clínica Huellitas',
  type: 'CLINIC',
  phone: '+54 2920 123456',
  address: 'Calle 123',
};

const validAppointmentInput = {
  petId,
  title: 'Control anual',
  scheduledAt: futureDate,
  notes: 'Llevar cartilla de vacunas',
};

const mockAppointment = {
  ...validAppointmentInput,

  id: appointmentId,

  professionalId: null,
  professional: null,
  professionalSnapshot: null,

  pet: {
    id: petId,
    name: 'Mia',
  },

  scheduledAt: new Date(futureDate),
  status: 'PENDING',

  healthRecordId: null,
  healthRecord: null,

  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockHealthRecord = {
  id: healthRecordId,
  petId,

  type: 'VET_VISIT',
  title: validAppointmentInput.title,
  visitReason: 'GENERAL',

  notes: validAppointmentInput.notes,
  dosage: null,

  appliedDate: new Date(futureDate.slice(0, 10)),
  nextDueDate: null,

  attachmentUrl: null,
  attachmentPublicId: null,

  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('Appointments API', () => {
  beforeEach(() => {
    vi.resetAllMocks();

    prismaMock.user.findUnique.mockResolvedValue({ tokenVersion: 0 });

    prismaMock.$transaction.mockImplementation(async (callback) =>
      callback(txMock)
    );

    txMock.pet.findFirst.mockResolvedValue({
      id: petId,
    });

    txMock.appointment.findFirst.mockResolvedValue(mockAppointment);

    txMock.appointment.create.mockResolvedValue(mockAppointment);

    txMock.appointment.update.mockResolvedValue(mockAppointment);
  });

  describe('Authentication', () => {
    it.each([
      ['get', BASE_URL],
      ['get', `${BASE_URL}/${appointmentId}`],
      ['post', BASE_URL],
      ['put', `${BASE_URL}/${appointmentId}`],
      ['post', `${BASE_URL}/${appointmentId}/status`],
    ] as const)('should protect %s %s with JWT', async (method, path) => {
      const response = await request(app)[method](path);

      expect(response.status).toBe(401);

      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });
  });

  describe('POST /appointments', () => {
    it('should create a pending appointment', async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set(auth)
        .send(validAppointmentInput);

      expect(response.status).toBe(201);

      expect(response.body).toMatchObject({
        id: appointmentId,
        status: 'PENDING',
        scheduledAt: futureDate,
        professionalId: null,
      });

      expect(txMock.pet.findFirst).toHaveBeenCalledWith({
        where: {
          id: petId,
          userId,
        },
        select: {
          id: true,
        },
      });
    });

    it('should create an appointment with an owned professional', async () => {
      txMock.professional.findFirst.mockResolvedValue(professional);

      txMock.appointment.create.mockResolvedValue({
        ...mockAppointment,
        professionalId,
        professional,
        professionalSnapshot: professional,
      });

      const response = await request(app)
        .post(BASE_URL)
        .set(auth)
        .send({
          ...validAppointmentInput,
          professionalId,
        });

      expect(response.status).toBe(201);

      expect(response.body.professional).toEqual(professional);

      expect(txMock.professional.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: professionalId,
            userId,
          },
        })
      );

      expect(txMock.appointment.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            professionalId,
            professionalSnapshot: professional,
          }),
        })
      );
    });

    it('should normalize dates to UTC', async () => {
      const utcDate = new Date(futureDate);

      const offsetDate = new Date(utcDate.getTime() - 3 * 3600000)
        .toISOString()
        .replace('Z', '-03:00');

      const response = await request(app)
        .post(BASE_URL)
        .set(auth)
        .send({
          ...validAppointmentInput,
          scheduledAt: offsetDate,
        });

      expect(response.status).toBe(201);

      expect(txMock.appointment.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            scheduledAt: utcDate,
          }),
        })
      );
    });

    it.each([
      { scheduledAt: '2020-01-01T00:00:00Z' },
      { scheduledAt: futureDate.replace('Z', '') },
      { scheduledAt: '2028-02-30T10:00:00Z' },
      { petId: 'invalid' },
      { title: '' },
      { status: 'COMPLETED' },
      { userId: 'user-2' },
      { healthRecordId },
    ])('should reject invalid appointment input %j', async (invalidInput) => {
      const response = await request(app)
        .post(BASE_URL)
        .set(auth)
        .send({
          ...validAppointmentInput,
          ...invalidInput,
        });

      expect(response.status).toBe(400);

      expect(txMock.appointment.create).not.toHaveBeenCalled();
    });

    it('should reject an unowned or missing pet', async () => {
      txMock.pet.findFirst.mockResolvedValue(null);

      const response = await request(app)
        .post(BASE_URL)
        .set(auth)
        .send(validAppointmentInput);

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('PET_NOT_FOUND');

      expect(txMock.appointment.create).not.toHaveBeenCalled();
    });

    it('should reject an unowned or missing professional', async () => {
      txMock.professional.findFirst.mockResolvedValue(null);

      const response = await request(app)
        .post(BASE_URL)
        .set(auth)
        .send({
          ...validAppointmentInput,
          professionalId,
        });

      expect(response.status).toBe(404);

      expect(response.body.error.code).toBe('PROFESSIONAL_NOT_FOUND');

      expect(txMock.appointment.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /appointments', () => {
    it('should list owned appointments with filters', async () => {
      txMock.appointment.findMany.mockResolvedValue([mockAppointment]);

      const response = await request(app).get(BASE_URL).set(auth).query({
        petId,
        status: 'PENDING',
        from: '2027-01-01',
        to: '2027-01-31',
      });

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);

      expect(txMock.appointment.findMany).toHaveBeenCalledWith({
        where: {
          pet: { userId },
          petId,
          status: 'PENDING',
          scheduledAt: {
            gte: new Date('2027-01-01T00:00:00Z'),
            lte: new Date('2027-01-31T23:59:59.999Z'),
          },
        },

        include: appointmentInclude,

        orderBy: [{ scheduledAt: 'asc' }, { id: 'asc' }],
      });
    });

    it('should return an empty array when there are no appointments', async () => {
      txMock.appointment.findMany.mockResolvedValue([]);

      const response = await request(app).get(BASE_URL).set(auth);

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it.each([
      { status: 'INVALID' },
      { from: '2027-02-30' },
      { from: '2027-02-01', to: '2027-01-01' },
      { petId: 'invalid' },
      { userId: 'user-2' },
    ])('should reject invalid filters %j', async (query) => {
      const response = await request(app).get(BASE_URL).set(auth).query(query);

      expect(response.status).toBe(400);

      expect(txMock.appointment.findMany).not.toHaveBeenCalled();
    });
  });

  describe('GET /appointments/:id', () => {
    it('should return an owned appointment', async () => {
      const response = await request(app)
        .get(`${BASE_URL}/${appointmentId}`)
        .set(auth);

      expect(response.status).toBe(200);

      expect(response.body.id).toBe(appointmentId);

      expect(txMock.appointment.findFirst).toHaveBeenCalledWith({
        where: {
          id: appointmentId,
          pet: { userId },
        },

        include: appointmentInclude,
      });
    });

    it('should preserve the deleted professional snapshot', async () => {
      txMock.appointment.findFirst.mockResolvedValue({
        ...mockAppointment,
        professionalId: null,
        professionalSnapshot: professional,
      });

      const response = await request(app)
        .get(`${BASE_URL}/${appointmentId}`)
        .set(auth);

      expect(response.status).toBe(200);

      expect(response.body.professionalId).toBeNull();

      expect(response.body.professionalSnapshot).toEqual(professional);
    });

    it('should reject an invalid UUID', async () => {
      const response = await request(app).get(`${BASE_URL}/invalid`).set(auth);

      expect(response.status).toBe(400);
    });

    it('should reject an unowned appointment', async () => {
      txMock.appointment.findFirst.mockResolvedValue(null);

      const response = await request(app)
        .get(`${BASE_URL}/${appointmentId}`)
        .set(auth);

      expect(response.status).toBe(404);

      expect(response.body.error.code).toBe('APPOINTMENT_NOT_FOUND');
    });
  });

  describe('PUT /appointments/:id', () => {
    it('should update an active appointment', async () => {
      txMock.appointment.update.mockResolvedValue({
        ...mockAppointment,
        title: 'Updated appointment',
      });

      const response = await request(app)
        .put(`${BASE_URL}/${appointmentId}`)
        .set(auth)
        .send({
          title: 'Updated appointment',
        });

      expect(response.status).toBe(200);

      expect(response.body.title).toBe('Updated appointment');
    });

    it('should reschedule the same appointment', async () => {
      txMock.appointment.update.mockResolvedValue({
        ...mockAppointment,
        scheduledAt: new Date(rescheduledDate),
        status: 'RESCHEDULED',
      });

      const response = await request(app)
        .put(`${BASE_URL}/${appointmentId}`)
        .set(auth)
        .send({
          scheduledAt: rescheduledDate,
        });

      expect(response.status).toBe(200);

      expect(response.body.status).toBe('RESCHEDULED');

      expect(txMock.appointment.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: appointmentId,
            pet: { userId },
          },
          data: expect.objectContaining({
            scheduledAt: new Date(rescheduledDate),
            status: 'RESCHEDULED',
          }),
        })
      );

      expect(txMock.appointment.create).not.toHaveBeenCalled();
    });

    it('should allow removing a professional', async () => {
      const response = await request(app)
        .put(`${BASE_URL}/${appointmentId}`)
        .set(auth)
        .send({
          professionalId: null,
        });

      expect(response.status).toBe(200);

      expect(txMock.appointment.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            professionalId: null,
          }),
        })
      );
    });

    it('should reject an unowned professional', async () => {
      txMock.professional.findFirst.mockResolvedValue(null);

      const response = await request(app)
        .put(`${BASE_URL}/${appointmentId}`)
        .set(auth)
        .send({
          professionalId,
        });

      expect(response.status).toBe(404);

      expect(txMock.appointment.update).not.toHaveBeenCalled();
    });

    it('should reject an unowned appointment', async () => {
      txMock.appointment.findFirst.mockResolvedValue(null);

      const response = await request(app)
        .put(`${BASE_URL}/${appointmentId}`)
        .set(auth)
        .send({
          title: 'Unauthorized update',
        });

      expect(response.status).toBe(404);

      expect(txMock.appointment.update).not.toHaveBeenCalled();
    });

    it.each(['COMPLETED', 'CANCELLED'])(
      'should reject updates to %s appointments',
      async (status) => {
        txMock.appointment.findFirst.mockResolvedValue({
          ...mockAppointment,
          status,
        });

        const response = await request(app)
          .put(`${BASE_URL}/${appointmentId}`)
          .set(auth)
          .send({
            title: 'New title',
          });

        expect(response.status).toBe(409);

        expect(txMock.appointment.update).not.toHaveBeenCalled();
      }
    );
  });

  describe('POST /appointments/:id/status', () => {
    const statusUrl = `${BASE_URL}/${appointmentId}/status`;

    it('should cancel an appointment without deleting it', async () => {
      txMock.appointment.update.mockResolvedValue({
        ...mockAppointment,
        status: 'CANCELLED',
      });

      const response = await request(app).post(statusUrl).set(auth).send({
        status: 'CANCELLED',
      });

      expect(response.status).toBe(200);

      expect(response.body.status).toBe('CANCELLED');

      expect(txMock.healthRecord.create).not.toHaveBeenCalled();
    });

    it('should complete an appointment without creating a medical record', async () => {
      txMock.appointment.update.mockResolvedValue({
        ...mockAppointment,
        status: 'COMPLETED',
      });

      const response = await request(app).post(statusUrl).set(auth).send({
        status: 'COMPLETED',
      });

      expect(response.status).toBe(200);

      expect(response.body.healthRecordId).toBeNull();

      expect(txMock.healthRecord.create).not.toHaveBeenCalled();
    });

    it('should create and link a VET_VISIT in a transaction', async () => {
      txMock.appointment.update
        .mockResolvedValueOnce({
          ...mockAppointment,
          status: 'COMPLETED',
        })
        .mockResolvedValueOnce({
          ...mockAppointment,
          status: 'COMPLETED',
          healthRecordId,
          healthRecord: mockHealthRecord,
        });

      txMock.healthRecord.create.mockResolvedValue({
        id: healthRecordId,
      });

      const response = await request(app).post(statusUrl).set(auth).send({
        status: 'COMPLETED',
        createHealthRecord: true,
      });

      expect(response.status).toBe(200);

      expect(response.body.healthRecordId).toBe(healthRecordId);

      expect(response.body.healthRecord.type).toBe('VET_VISIT');

      expect(prismaMock.$transaction).toHaveBeenCalledWith(
        expect.any(Function),
        {
          isolationLevel: 'Serializable',
        }
      );

      expect(txMock.healthRecord.create).toHaveBeenCalledWith({
        data: {
          petId,
          type: 'VET_VISIT',
          title: validAppointmentInput.title,
          visitReason: 'GENERAL',
          appliedDate: new Date(futureDate.slice(0, 10)),
          notes: validAppointmentInput.notes,
        },

        select: {
          id: true,
        },
      });
    });

    it('should prevent duplicate medical records', async () => {
      txMock.appointment.findFirst.mockResolvedValue({
        ...mockAppointment,
        status: 'COMPLETED',
        healthRecordId,
        healthRecord: mockHealthRecord,
      });

      const response = await request(app).post(statusUrl).set(auth).send({
        status: 'COMPLETED',
        createHealthRecord: true,
      });

      expect(response.status).toBe(200);

      expect(response.body.healthRecordId).toBe(healthRecordId);

      expect(txMock.healthRecord.create).not.toHaveBeenCalled();

      expect(txMock.appointment.update).not.toHaveBeenCalled();
    });

    it('should reschedule an appointment', async () => {
      txMock.appointment.update.mockResolvedValue({
        ...mockAppointment,
        scheduledAt: new Date(rescheduledDate),
        status: 'RESCHEDULED',
      });

      const response = await request(app).post(statusUrl).set(auth).send({
        status: 'RESCHEDULED',
        scheduledAt: rescheduledDate,
      });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('RESCHEDULED');

      expect(txMock.appointment.create).not.toHaveBeenCalled();
    });

    it('should return 409 for concurrent write conflicts', async () => {
      prismaMock.$transaction.mockRejectedValue({
        code: 'P2034',
      });

      const response = await request(app).post(statusUrl).set(auth).send({
        status: 'COMPLETED',
        createHealthRecord: true,
      });

      expect(response.status).toBe(409);

      expect(response.body.error.code).toBe('APPOINTMENT_CONFLICT');
    });

    it('should reject an unowned appointment', async () => {
      txMock.appointment.findFirst.mockResolvedValue(null);

      const response = await request(app).post(statusUrl).set(auth).send({
        status: 'CANCELLED',
      });

      expect(response.status).toBe(404);
    });

    it.each([
      { status: 'RESCHEDULED' },
      {
        status: 'CANCELLED',
        createHealthRecord: true,
      },
      {
        status: 'COMPLETED',
        healthRecord: {
          visitReason: 'GENERAL',
        },
      },
      {
        status: 'COMPLETED',
        createHealthRecord: true,
        healthRecord: {
          appliedDate: '2027-02-30',
        },
      },
    ])('should reject invalid status requests %j', async (data) => {
      const response = await request(app).post(statusUrl).set(auth).send(data);

      expect(response.status).toBe(400);

      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it('should reject reopening a cancelled appointment', async () => {
      txMock.appointment.findFirst.mockResolvedValue({
        ...mockAppointment,
        status: 'CANCELLED',
      });

      const response = await request(app).post(statusUrl).set(auth).send({
        status: 'PENDING',
      });

      expect(response.status).toBe(409);
    });
  });

  describe('Calendar and reminders integration', () => {
    it('should only query active appointments', async () => {
      txMock.appointment.findMany.mockResolvedValue([]);

      await listUpcomingAppointments(
        userId,
        new Date(futureDate),
        new Date(rescheduledDate)
      );

      expect(txMock.appointment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            pet: { userId },

            status: {
              in: ['PENDING', 'RESCHEDULED'],
            },

            scheduledAt: {
              gte: new Date(futureDate),
              lte: new Date(rescheduledDate),
            },
          },
        })
      );
    });
  });
});
