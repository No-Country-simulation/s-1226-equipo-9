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
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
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

const populatedHealthBackground = {
  conditions: [
    {
      name: 'Dermatitis',
      diagnosedAt: '2026-04',
      status: 'CONTROLLED',
      notes: 'Controlada con seguimiento veterinario',
    },
    {
      name: 'Insuficiencia renal',
      status: 'ACTIVE',
    },
  ],
  allergies: ['Pollo', 'Polen'],
  currentMedications: [
    {
      name: 'Antihistamínico',
      instructions: 'Según indicación veterinaria',
    },
    {
      name: 'Omeprazol',
    },
  ],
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

describe('Antecedentes de salud de mascotas', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.user.findUnique.mockResolvedValue({ tokenVersion: 0 });
    cloudinaryMock.deleteFile.mockResolvedValue(undefined);
    prismaMock.healthRecord.findMany.mockResolvedValue([]);
  });

  describe('POST /pets', () => {
    it('crea una mascota sin antecedentes y devuelve las listas vacías', async () => {
      prismaMock.pet.create.mockResolvedValue(mockPet);

      const response = await request(app)
        .post(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .send(validPetInput);

      expect(response.status).toBe(201);
      expect(response.body.healthBackground).toEqual(emptyHealthBackground);
      expect(prismaMock.pet.create).toHaveBeenCalledWith({
        data: {
          ...validPetInput,
          healthBackground: emptyHealthBackground,
          userId,
        },
      });
      expect(prismaMock.healthRecord.create).not.toHaveBeenCalled();
    });

    it('registra múltiples condiciones, alergias y medicamentos', async () => {
      prismaMock.pet.create.mockResolvedValue({
        ...mockPet,
        healthBackground: populatedHealthBackground,
      });

      const response = await request(app)
        .post(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .send({
          ...validPetInput,
          healthBackground: populatedHealthBackground,
        });

      expect(response.status).toBe(201);
      expect(response.body.healthBackground).toEqual(populatedHealthBackground);
      expect(prismaMock.pet.create).toHaveBeenCalledWith({
        data: {
          ...validPetInput,
          healthBackground: populatedHealthBackground,
          userId,
        },
      });
      expect(prismaMock.healthRecord.create).not.toHaveBeenCalled();
    });

    it('normaliza textos, completa listas omitidas y aplica ACTIVE por defecto', async () => {
      const storedHealthBackground = {
        conditions: [
          {
            name: 'Dermatitis',
            status: 'ACTIVE',
            notes: 'Observación',
          },
        ],
        allergies: [],
        currentMedications: [
          {
            name: 'Antihistamínico',
            instructions: 'Cada 12 horas',
          },
        ],
      };

      prismaMock.pet.create.mockResolvedValue({
        ...mockPet,
        healthBackground: storedHealthBackground,
      });

      const response = await request(app)
        .post(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .send({
          ...validPetInput,
          healthBackground: {
            conditions: [
              {
                name: '  Dermatitis  ',
                notes: '  Observación  ',
              },
            ],
            currentMedications: [
              {
                name: '  Antihistamínico  ',
                instructions: '  Cada 12 horas  ',
              },
            ],
          },
        });

      expect(response.status).toBe(201);
      expect(response.body.healthBackground).toEqual(storedHealthBackground);
      expect(prismaMock.pet.create).toHaveBeenCalledWith({
        data: {
          ...validPetInput,
          healthBackground: storedHealthBackground,
          userId,
        },
      });
    });

    it.each([
      [
        'nombre de condición vacío',
        { conditions: [{ name: '   ' }] },
        'healthBackground.conditions.0.name',
      ],
      [
        'estado inválido',
        {
          conditions: [{ name: 'Dermatitis', status: 'UNKNOWN' }],
        },
        'healthBackground.conditions.0.status',
      ],
      [
        'fecha con formato inválido',
        {
          conditions: [{ name: 'Dermatitis', diagnosedAt: '2026-13' }],
        },
        'healthBackground.conditions.0.diagnosedAt',
      ],
      [
        'medicamento sin nombre',
        { currentMedications: [{ instructions: 'Cada 12 horas' }] },
        'healthBackground.currentMedications.0.name',
      ],
      ['alergia vacía', { allergies: ['   '] }, 'healthBackground.allergies.0'],
      [
        'lista con tipo incorrecto',
        { allergies: 'Pollo' },
        'healthBackground.allergies',
      ],
      [
        'demasiadas condiciones',
        {
          conditions: Array.from({ length: 51 }, (_, index) => ({
            name: `Condición ${index + 1}`,
          })),
        },
        'healthBackground.conditions',
      ],
    ])('rechaza %s al crear', async (_caseName, healthBackground, field) => {
      const response = await request(app)
        .post(BASE_URL)
        .set('Authorization', `Bearer ${token}`)
        .send({ ...validPetInput, healthBackground });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([expect.objectContaining({ field })])
      );
      expect(prismaMock.pet.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /pets y GET /pets/:id', () => {
    it('devuelve los antecedentes en el listado', async () => {
      prismaMock.pet.findMany.mockResolvedValue([
        {
          ...mockPet,
          healthBackground: populatedHealthBackground,
        },
      ]);

      const response = await request(app)
        .get(BASE_URL)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body[0].healthBackground).toEqual(
        populatedHealthBackground
      );
    });

    it('devuelve los antecedentes en el detalle', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({
        ...mockPet,
        healthBackground: populatedHealthBackground,
      });

      const response = await request(app)
        .get(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.healthBackground).toEqual(populatedHealthBackground);
    });

    it('mantiene compatibilidad con mascotas sin el campo almacenado', async () => {
      const legacyPet = { ...mockPet };
      Reflect.deleteProperty(legacyPet, 'healthBackground');
      prismaMock.pet.findFirst.mockResolvedValue(legacyPet);

      const response = await request(app)
        .get(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.healthBackground).toEqual(emptyHealthBackground);
    });
  });

  describe('PUT /pets/:id', () => {
    it('reemplaza los antecedentes y no crea registros médicos', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({ id: petId });
      prismaMock.pet.update.mockResolvedValue({
        ...mockPet,
        healthBackground: populatedHealthBackground,
      });

      const response = await request(app)
        .put(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ healthBackground: populatedHealthBackground });

      expect(response.status).toBe(200);
      expect(response.body.healthBackground).toEqual(populatedHealthBackground);
      expect(prismaMock.pet.update).toHaveBeenCalledWith({
        where: { id: petId, userId },
        data: { healthBackground: populatedHealthBackground },
      });
      expect(prismaMock.healthRecord.create).not.toHaveBeenCalled();
      expect(prismaMock.healthRecord.update).not.toHaveBeenCalled();
    });

    it('permite limpiar los antecedentes con listas vacías', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({ id: petId });
      prismaMock.pet.update.mockResolvedValue(mockPet);

      const response = await request(app)
        .put(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ healthBackground: emptyHealthBackground });

      expect(response.status).toBe(200);
      expect(response.body.healthBackground).toEqual(emptyHealthBackground);
      expect(prismaMock.pet.update).toHaveBeenCalledWith({
        where: { id: petId, userId },
        data: { healthBackground: emptyHealthBackground },
      });
    });

    it('no modifica los antecedentes cuando se actualizan otros campos', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({ id: petId });
      prismaMock.pet.update.mockResolvedValue({
        ...mockPet,
        name: 'Luna Actualizada',
        healthBackground: populatedHealthBackground,
      });

      const response = await request(app)
        .put(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Luna Actualizada' });

      expect(response.status).toBe(200);
      expect(response.body.healthBackground).toEqual(populatedHealthBackground);
      expect(prismaMock.pet.update).toHaveBeenCalledWith({
        where: { id: petId, userId },
        data: { name: 'Luna Actualizada' },
      });
    });

    it('exige el bloque completo al enviar healthBackground', async () => {
      const response = await request(app)
        .put(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          healthBackground: {
            conditions: [],
          },
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(prismaMock.pet.update).not.toHaveBeenCalled();
    });

    it('rechaza antecedentes inválidos sin actualizar la mascota', async () => {
      const response = await request(app)
        .put(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          healthBackground: {
            conditions: [
              {
                name: 'Dermatitis',
                diagnosedAt: 'abril-2026',
                status: 'CURED',
              },
            ],
            allergies: ['Pollo'],
            currentMedications: [],
          },
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(prismaMock.pet.findFirst).not.toHaveBeenCalled();
      expect(prismaMock.pet.update).not.toHaveBeenCalled();
    });

    it('devuelve 404 PET_NOT_FOUND al consultar o modificar antecedentes de otro usuario', async () => {
      prismaMock.pet.findFirst.mockResolvedValue(null);
      const foreignGet = await request(app)
        .get(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${otherUserToken}`);
      const foreignPut = await request(app)
        .put(`${BASE_URL}/${petId}`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send({ healthBackground: populatedHealthBackground });
      const missingPut = await request(app)
        .put(`${BASE_URL}/22222222-2222-4222-8222-222222222222`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send({ healthBackground: populatedHealthBackground });

      expect(foreignGet.status).toBe(404);
      expect(foreignPut.status).toBe(404);
      expect(missingPut.status).toBe(404);
      expect(foreignPut.body).toEqual(missingPut.body);
      expect(foreignPut.body.error.code).toBe('PET_NOT_FOUND');
      expect(prismaMock.pet.update).not.toHaveBeenCalled();
    });
  });
});
