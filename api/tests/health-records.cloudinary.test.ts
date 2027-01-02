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
      findMany: vi.fn(),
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

const userId = 'user-1';
const petId = '11111111-1111-4111-8111-111111111111';

const token = signAuthToken(userId, 0);

const BASE_URL = `/api/v1/pets/${petId}/photo`;

const imageBuffer = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aNZoAAAAASUVORK5CYII=',
  'base64'
);

const photoUrl = 'https://res.cloudinary.com/test/image/upload/luna.png';

const photoPublicId = 'pet-health-tracker/pets/test-image';

const mockPet = {
  id: petId,
  userId,
  name: 'Luna',
  species: 'Perro',
  breed: 'Caniche',
  ageInMonths: 24,
  weight: 5.5,
  photoUrl: null,
  photoPublicId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('Pets Cloudinary API', () => {
  beforeEach(() => {
    vi.resetAllMocks();

    prismaMock.user.findUnique.mockResolvedValue({ tokenVersion: 0 });
    cloudinaryMock.uploadFile.mockResolvedValue({
      publicId: photoPublicId,
      url: photoUrl,
      resourceType: 'image',
      deliveryType: 'upload',
    });

    cloudinaryMock.deleteFile.mockResolvedValue(undefined);
  });

  describe('PUT /pets/:id/photo', () => {
    it('sube una foto para una mascota del usuario autenticado', async () => {
      prismaMock.pet.findFirst.mockResolvedValue(mockPet);

      prismaMock.pet.update.mockResolvedValue({
        ...mockPet,
        photoUrl,
        photoPublicId,
      });

      const response = await request(app)
        .put(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .attach('photo', imageBuffer, {
          filename: 'test.png',
          contentType: 'image/png',
        });

      expect(response.status).toBe(200);

      expect(response.body).toMatchObject({
        photoUrl,
        photoPublicId,
      });

      expect(cloudinaryMock.uploadFile).toHaveBeenCalledWith(
        expect.any(Buffer),
        'pets'
      );

      expect(prismaMock.pet.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: petId, userId },
          data: expect.objectContaining({
            photoUrl,
            photoPublicId,
          }),
        })
      );
    });

    it('rechaza la solicitud si no hay token', async () => {
      const response = await request(app)
        .put(BASE_URL)
        .attach('photo', imageBuffer, {
          filename: 'test.png',
          contentType: 'image/png',
        });

      expect(response.status).toBe(401);

      expect(cloudinaryMock.uploadFile).not.toHaveBeenCalled();
    });

    it('rechaza subir una foto a una mascota ajena', async () => {
      prismaMock.pet.findFirst.mockResolvedValue(null);

      const response = await request(app)
        .put(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .attach('photo', imageBuffer, {
          filename: 'test.png',
          contentType: 'image/png',
        });

      expect(response.status).toBe(404);

      expect(cloudinaryMock.uploadFile).not.toHaveBeenCalled();
    });

    it('rechaza un formato de archivo no permitido', async () => {
      const response = await request(app)
        .put(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .attach('photo', Buffer.from('archivo de texto'), {
          filename: 'test.txt',
          contentType: 'text/plain',
        });

      expect(response.status).toBe(400);

      expect(cloudinaryMock.uploadFile).not.toHaveBeenCalled();
    });

    it('rechaza un archivo que supera los 5 MB', async () => {
      const largeBuffer = Buffer.alloc(6 * 1024 * 1024);

      const response = await request(app)
        .put(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .attach('photo', largeBuffer, {
          filename: 'large.png',
          contentType: 'image/png',
        });

      expect(response.status).toBe(413);

      expect(cloudinaryMock.uploadFile).not.toHaveBeenCalled();
    });

    it('elimina la foto anterior al reemplazarla', async () => {
      const oldPublicId = 'pet-health-tracker/pets/old-image';

      prismaMock.pet.findFirst.mockResolvedValue({
        ...mockPet,
        photoUrl: 'https://example.com/old-image.png',
        photoPublicId: oldPublicId,
      });

      prismaMock.pet.update.mockResolvedValue({
        ...mockPet,
        photoUrl,
        photoPublicId,
      });

      const response = await request(app)
        .put(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .attach('photo', imageBuffer, {
          filename: 'test.png',
          contentType: 'image/png',
        });

      expect(response.status).toBe(200);

      expect(cloudinaryMock.deleteFile).toHaveBeenCalledWith(
        oldPublicId,
        'upload'
      );
    });

    it('elimina la nueva foto si falla la actualización de la base de datos', async () => {
      prismaMock.pet.findFirst.mockResolvedValue(mockPet);

      prismaMock.pet.update.mockRejectedValue(new Error('Database error'));

      const response = await request(app)
        .put(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .attach('photo', imageBuffer, {
          filename: 'test.png',
          contentType: 'image/png',
        });

      expect(response.status).toBe(500);

      expect(cloudinaryMock.deleteFile).toHaveBeenCalledWith(
        photoPublicId,
        'upload'
      );
    });
  });

  describe('DELETE /pets/:id/photo', () => {
    it('elimina la foto de una mascota', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({
        ...mockPet,
        photoUrl,
        photoPublicId,
      });

      prismaMock.pet.update.mockResolvedValue(mockPet);

      const response = await request(app)
        .delete(BASE_URL)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(204);

      expect(prismaMock.pet.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: petId, userId },
          data: expect.objectContaining({
            photoUrl: null,
            photoPublicId: null,
          }),
        })
      );

      expect(cloudinaryMock.deleteFile).toHaveBeenCalledWith(
        photoPublicId,
        'upload'
      );
    });

    it('rechaza eliminar la foto de una mascota ajena', async () => {
      prismaMock.pet.findFirst.mockResolvedValue(null);

      const response = await request(app)
        .delete(BASE_URL)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);

      expect(cloudinaryMock.deleteFile).not.toHaveBeenCalled();
    });
  });
});
