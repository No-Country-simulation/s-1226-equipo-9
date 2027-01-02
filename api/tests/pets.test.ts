import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const { prismaMock, cloudinaryMock } = vi.hoisted(() => ({
  prismaMock: {
    user: {
      findUnique: vi.fn(),
    },
    pet: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    healthRecord: {
      findMany: vi.fn().mockResolvedValue([]),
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

import app from '../src/app.js';
import { signAuthToken } from '../src/utils/jwt.js';

const BASE_URL = '/api/v1/pets';

const userId = 'user-1';
const otherUserId = 'user-2';
const petId = '11111111-1111-4111-8111-111111111111';

const token = signAuthToken(userId, 0);
const otherUserToken = signAuthToken(otherUserId, 0);

const validPetInput = {
  name: 'Luna',
  species: 'Perro',
  breed: 'Labrador',
  ageInMonths: 24,
  weight: 12.5,
  photoUrl: null,
};

const emptyHealthBackground = {
  conditions: [],
  allergies: [],
  currentMedications: [],
};

const mockPet = {
  id: petId,
  ...validPetInput,
  userId,
  photoPublicId: null,
  healthBackground: emptyHealthBackground,
  createdAt: new Date('2026-12-18T10:00:00.000Z'),
  updatedAt: new Date('2026-12-18T10:00:00.000Z'),
};

describe('Pets API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.user.findUnique.mockResolvedValue({ tokenVersion: 0 });
    prismaMock.healthRecord.findMany.mockResolvedValue([]);
    cloudinaryMock.deleteFile.mockResolvedValue(undefined);
  });

  describe('POST /pets', () => {
    it('should create a pet for the authenticated user', async () => {
      prismaMock.pet.create.mockResolvedValue(mockPet);

      const response = await request(app)
        .post(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .send(validPetInput);

      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({
        id: petId,
        name: 'Luna',
        userId,
      });

      expect(prismaMock.pet.create).toHaveBeenCalledWith({
        data: {
          ...validPetInput,
          healthBackground: emptyHealthBackground,
          userId,
        },
      });
    });

    it('should return 401 when no token is provided', async () => {
      const response = await request(app).post(BASE_URL).send(validPetInput);

      expect(response.status).toBe(401);
      expect(prismaMock.pet.create).not.toHaveBeenCalled();
    });

    it('should return 400 when the input is invalid', async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .send({
          ...validPetInput,
          weight: -5,
        });

      expect(response.status).toBe(400);
      expect(prismaMock.pet.create).not.toHaveBeenCalled();
    });

    it('should ignore forged userId when creating a pet', async () => {
      prismaMock.pet.create.mockResolvedValue(mockPet);

      const response = await request(app)
        .post(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .send({ ...validPetInput, userId: otherUserId });

      expect(response.status).toBe(201);
      expect(prismaMock.pet.create).toHaveBeenCalledWith({
        data: {
          ...validPetInput,
          healthBackground: emptyHealthBackground,
          userId,
        },
      });
    });
  });

  describe('GET /pets', () => {
    it('should return only the authenticated user pets', async () => {
      prismaMock.pet.findMany.mockResolvedValue([mockPet]);

      const response = await request(app)
        .get(BASE_URL)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0]).toMatchObject({
        id: petId,
        name: 'Luna',
      });

      expect(prismaMock.pet.findMany).toHaveBeenCalledWith({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should return 401 when no token is provided', async () => {
      const response = await request(app).get(BASE_URL);

      expect(response.status).toBe(401);
      expect(prismaMock.pet.findMany).not.toHaveBeenCalled();
    });
  });

  describe('GET /pets/:id', () => {
    it('should return a pet belonging to the authenticated user', async () => {
      prismaMock.pet.findFirst.mockResolvedValue(mockPet);

      const response = await request(app)
        .get(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        id: petId,
        name: 'Luna',
      });

      expect(prismaMock.pet.findFirst).toHaveBeenCalledWith({
        where: {
          id: petId,
          userId,
        },
      });
    });

    it('should return 404 when the pet does not belong to the user', async () => {
      prismaMock.pet.findFirst.mockResolvedValue(null);

      const response = await request(app)
        .get(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${otherUserToken}`);

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('PET_NOT_FOUND');
    });
  });

  describe('PUT /pets/:id', () => {
    it('should update a pet belonging to the authenticated user', async () => {
      const updatedPet = {
        ...mockPet,
        name: 'Luna Updated',
      };

      prismaMock.pet.findFirst.mockResolvedValue(mockPet);
      prismaMock.pet.update.mockResolvedValue(updatedPet);

      const response = await request(app)
        .put(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Luna Updated' });

      expect(response.status).toBe(200);
      expect(response.body.name).toBe('Luna Updated');

      expect(prismaMock.pet.update).toHaveBeenCalledWith({
        where: { id: petId, userId },
        data: { name: 'Luna Updated' },
      });
    });

    it('should return 404 when trying to update another user pet', async () => {
      prismaMock.pet.findFirst.mockResolvedValue(null);

      const response = await request(app)
        .put(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send({ name: 'Unauthorized update' });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        error: {
          code: 'PET_NOT_FOUND',
          message: 'Mascota no encontrada',
        },
      });
      expect(prismaMock.pet.update).not.toHaveBeenCalled();
    });

    it('should return 404 on P2025 race condition during update', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({ id: petId });
      prismaMock.pet.update.mockRejectedValue({ code: 'P2025' });

      const response = await request(app)
        .put(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Race Update' });

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('PET_NOT_FOUND');
    });

    it('should return 400 when no fields are provided', async () => {
      const response = await request(app)
        .put(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(400);
      expect(prismaMock.pet.update).not.toHaveBeenCalled();
    });
  });

  describe('DELETE /pets/:id', () => {
    it('should delete a pet belonging to the authenticated user and clean up Cloudinary assets afterwards', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({
        ...mockPet,
        photoPublicId: 'pet-health-tracker/pets/photo-1',
      });
      prismaMock.healthRecord.findMany.mockResolvedValue([
        {
          attachmentPublicId: 'pet-health-tracker/health-records/receta-1',
        },
      ]);
      prismaMock.pet.delete.mockResolvedValue(mockPet);

      const response = await request(app)
        .delete(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(204);
      expect(prismaMock.healthRecord.findMany).toHaveBeenCalledWith({
        where: {
          petId,
          pet: { userId },
          attachmentPublicId: { not: null },
        },
        select: { attachmentPublicId: true },
      });
      expect(prismaMock.pet.delete).toHaveBeenCalledWith({
        where: { id: petId, userId },
      });
      expect(cloudinaryMock.deleteFile).toHaveBeenCalledWith(
        'pet-health-tracker/health-records/receta-1',
        'authenticated'
      );
      expect(cloudinaryMock.deleteFile).toHaveBeenCalledWith(
        'pet-health-tracker/pets/photo-1',
        'upload'
      );
      expect(prismaMock.pet.delete.mock.invocationCallOrder[0]).toBeLessThan(
        cloudinaryMock.deleteFile.mock.invocationCallOrder[0]
      );
    });

    it('should not delete attachments when pet deletion fails with P2025', async () => {
      prismaMock.pet.findFirst.mockResolvedValue(mockPet);
      prismaMock.healthRecord.findMany.mockResolvedValue([
        {
          attachmentPublicId: 'pet-health-tracker/health-records/receta-1',
        },
      ]);
      prismaMock.pet.delete.mockRejectedValue({ code: 'P2025' });

      const response = await request(app)
        .delete(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('PET_NOT_FOUND');
      expect(cloudinaryMock.deleteFile).not.toHaveBeenCalled();
    });

    it('should return 404 when trying to delete another user pet', async () => {
      prismaMock.pet.findFirst.mockResolvedValue(null);

      const response = await request(app)
        .delete(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${otherUserToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        error: {
          code: 'PET_NOT_FOUND',
          message: 'Mascota no encontrada',
        },
      });
      expect(prismaMock.pet.delete).not.toHaveBeenCalled();
      expect(cloudinaryMock.deleteFile).not.toHaveBeenCalled();
    });
  });
});
