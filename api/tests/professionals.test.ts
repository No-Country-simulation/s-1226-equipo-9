import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    user: {
      findUnique: vi.fn(),
    },
    professional: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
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

const BASE_URL = '/api/v1/professionals';

const userId = 'user-1';
const otherUserId = 'user-2';

const professionalId = '11111111-1111-4111-8111-111111111111';

const token = signAuthToken(userId, 0);
const otherUserToken = signAuthToken(otherUserId, 0);

const validProfessionalInput = {
  name: 'Dra. Laura Pérez',
  type: 'VETERINARIAN',
  phone: '+54 9 11 5555-1234',
  address: 'Calle 10 456',
  email: 'laura@example.com',
  website: null,
  notes: null,
};

const mockProfessional = {
  id: professionalId,
  userId,
  ...validProfessionalInput,
  createdAt: new Date('2026-12-27T10:00:00.000Z'),
  updatedAt: new Date('2026-12-27T10:00:00.000Z'),
};

describe('Professionals API', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    prismaMock.user.findUnique.mockResolvedValue({ tokenVersion: 0 });
  });

  describe('POST /professionals', () => {
    it('should create a veterinarian', async () => {
      prismaMock.professional.create.mockResolvedValue(mockProfessional);

      const response = await request(app)
        .post(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .send(validProfessionalInput);

      expect(response.status).toBe(201);

      expect(response.body).toMatchObject({
        id: professionalId,
        name: 'Dra. Laura Pérez',
        type: 'VETERINARIAN',
        userId,
      });

      expect(prismaMock.professional.create).toHaveBeenCalledWith({
        data: {
          ...validProfessionalInput,
          userId,
        },
      });
    });

    it('should create a veterinary clinic', async () => {
      const clinicInput = {
        ...validProfessionalInput,
        name: 'Clínica Huellitas',
        type: 'CLINIC',
      };

      prismaMock.professional.create.mockResolvedValue({
        ...mockProfessional,
        ...clinicInput,
      });

      const response = await request(app)
        .post(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .send(clinicInput);

      expect(response.status).toBe(201);
      expect(response.body.type).toBe('CLINIC');
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post(BASE_URL)
        .send(validProfessionalInput);

      expect(response.status).toBe(401);

      expect(prismaMock.professional.create).not.toHaveBeenCalled();
    });

    it('should return 400 when required fields are missing', async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Clínica Huellitas',
        });

      expect(response.status).toBe(400);

      expect(prismaMock.professional.create).not.toHaveBeenCalled();
    });

    it('should return 400 for an invalid professional type', async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .send({
          ...validProfessionalInput,
          type: 'INVALID',
        });

      expect(response.status).toBe(400);
    });

    it('should return 400 for an invalid email', async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .send({
          ...validProfessionalInput,
          email: 'invalid-email',
        });

      expect(response.status).toBe(400);
    });

    it('should return 400 for an invalid phone', async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .send({
          ...validProfessionalInput,
          phone: 'invalid-phone',
        });

      expect(response.status).toBe(400);
    });

    it('should reject a userId provided by the client', async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .send({
          ...validProfessionalInput,
          userId: otherUserId,
        });

      expect(response.status).toBe(400);

      expect(prismaMock.professional.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /professionals', () => {
    it('should list professionals for the authenticated user', async () => {
      prismaMock.professional.findMany.mockResolvedValue([mockProfessional]);

      const response = await request(app)
        .get(BASE_URL)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].userId).toBe(userId);

      expect(prismaMock.professional.findMany).toHaveBeenCalledWith({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should return an empty array when no professionals exist', async () => {
      prismaMock.professional.findMany.mockResolvedValue([]);

      const response = await request(app)
        .get(BASE_URL)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app).get(BASE_URL);

      expect(response.status).toBe(401);

      expect(prismaMock.professional.findMany).not.toHaveBeenCalled();
    });
  });

  describe('PUT /professionals/:id', () => {
    it('should update an owned professional', async () => {
      prismaMock.professional.update.mockResolvedValue({
        ...mockProfessional,
        name: 'Dra. Laura Gómez',
      });

      const response = await request(app)
        .put(`${BASE_URL}/${professionalId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Dra. Laura Gómez',
        });

      expect(response.status).toBe(200);
      expect(response.body.name).toBe('Dra. Laura Gómez');

      expect(prismaMock.professional.update).toHaveBeenCalledWith({
        where: {
          id: professionalId,
          userId,
        },
        data: {
          name: 'Dra. Laura Gómez',
        },
      });
    });

    it('should allow clearing an optional field', async () => {
      prismaMock.professional.update.mockResolvedValue({
        ...mockProfessional,
        email: null,
      });

      const response = await request(app)
        .put(`${BASE_URL}/${professionalId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          email: null,
        });

      expect(response.status).toBe(200);
      expect(response.body.email).toBeNull();

      expect(prismaMock.professional.update).toHaveBeenCalledWith({
        where: {
          id: professionalId,
          userId,
        },
        data: {
          email: null,
        },
      });
    });

    it('should return 400 for an empty body', async () => {
      const response = await request(app)
        .put(`${BASE_URL}/${professionalId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(400);

      expect(prismaMock.professional.update).not.toHaveBeenCalled();
    });

    it('should return 400 for an invalid UUID', async () => {
      const response = await request(app)
        .put(`${BASE_URL}/invalid-id`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Nuevo nombre',
        });

      expect(response.status).toBe(400);

      expect(prismaMock.professional.update).not.toHaveBeenCalled();
    });

    it('should return 404 when the professional belongs to another user', async () => {
      prismaMock.professional.update.mockRejectedValue({
        code: 'P2025',
      });

      const response = await request(app)
        .put(`${BASE_URL}/${professionalId}`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send({
          name: 'Nombre no autorizado',
        });

      expect(response.status).toBe(404);

      expect(prismaMock.professional.update).toHaveBeenCalledWith({
        where: {
          id: professionalId,
          userId: otherUserId,
        },
        data: {
          name: 'Nombre no autorizado',
        },
      });

      expect(response.body.error.code).toBe('PROFESSIONAL_NOT_FOUND');
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .put(`${BASE_URL}/${professionalId}`)
        .send({
          name: 'Nuevo nombre',
        });

      expect(response.status).toBe(401);

      expect(prismaMock.professional.update).not.toHaveBeenCalled();
    });
  });

  describe('DELETE /professionals/:id', () => {
    it('should delete an owned professional', async () => {
      prismaMock.professional.delete.mockResolvedValue(mockProfessional);

      const response = await request(app)
        .delete(`${BASE_URL}/${professionalId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(204);

      expect(prismaMock.professional.delete).toHaveBeenCalledWith({
        where: {
          id: professionalId,
          userId,
        },
      });
    });

    it('should return 404 when the professional belongs to another user', async () => {
      prismaMock.professional.delete.mockRejectedValue({
        code: 'P2025',
      });

      const response = await request(app)
        .delete(`${BASE_URL}/${professionalId}`)
        .set('Authorization', `Bearer ${otherUserToken}`);

      expect(response.status).toBe(404);

      expect(prismaMock.professional.delete).toHaveBeenCalledWith({
        where: {
          id: professionalId,
          userId: otherUserId,
        },
      });

      expect(response.body.error.code).toBe('PROFESSIONAL_NOT_FOUND');
    });

    it('should return 400 for an invalid UUID', async () => {
      const response = await request(app)
        .delete(`${BASE_URL}/invalid-id`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(400);

      expect(prismaMock.professional.delete).not.toHaveBeenCalled();
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app).delete(
        `${BASE_URL}/${professionalId}`
      );

      expect(response.status).toBe(401);

      expect(prismaMock.professional.delete).not.toHaveBeenCalled();
    });
  });
});
