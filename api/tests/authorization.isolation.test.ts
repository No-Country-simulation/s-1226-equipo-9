import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock, cloudinaryMock } = vi.hoisted(() => ({
  prismaMock: {
    user: {
      findUnique: vi.fn(),
    },
    pet: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    nutritionPlan: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    healthRecord: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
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

const USER_A = 'user-a';
const USER_B = 'user-b';
const PET_A = '11111111-1111-4111-8111-111111111111';
const PET_B = '22222222-2222-4222-8222-222222222222';
const PET_MISSING = '33333333-3333-4333-8333-333333333333';
const NP_A = '44444444-4444-4444-8444-444444444444';
const NP_MISSING = '55555555-5555-4555-8555-555555555555';
const HR_A = '66666666-6666-4666-8666-666666666666';
const HR_MISSING = '77777777-7777-4777-8777-777777777777';

const tokenA = signAuthToken(USER_A, 0);
const tokenB = signAuthToken(USER_B, 0);

const now = new Date('2026-12-24T10:00:00.000Z');
const appliedDate = new Date('2026-12-20T00:00:00.000Z');

const petARecord = {
  id: PET_A,
  name: 'Luna',
  species: 'Perro' as const,
  breed: 'Mestiza',
  ageInMonths: 24,
  weight: 10,
  photoUrl: null,
  photoPublicId: null,
  userId: USER_A,
  createdAt: now,
  updatedAt: now,
};

const nutritionARecord = {
  id: NP_A,
  petId: PET_A,
  dietType: 'BALANCED' as const,
  foodDescription: 'Croquetas adulto',
  portionGrams: 180,
  feedingTimes: ['08:00', '20:00'],
  reminderActive: true,
  createdAt: now,
  updatedAt: now,
};

const healthRecordA = {
  id: HR_A,
  petId: PET_A,
  type: 'VACCINE' as const,
  title: 'Séxtuple',
  visitReason: null,
  dosage: null,
  appliedDate,
  nextDueDate: null,
  notes: null,
  attachmentUrl: null as string | null,
  attachmentPublicId: null as string | null,
  createdAt: now,
  updatedAt: now,
};

const cloudinaryPdfUrl =
  'https://res.cloudinary.com/demo/image/authenticated/cartilla.pdf';
const cloudinaryPublicId = 'pet-health-tracker/health-records/cartilla';

describe('Autorización y aislamiento de datos entre usuarios ([BE-012])', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.user.findUnique.mockResolvedValue({ tokenVersion: 0 });
    cloudinaryMock.uploadFile.mockResolvedValue({
      publicId: cloudinaryPublicId,
      url: cloudinaryPdfUrl,
      resourceType: 'image',
      deliveryType: 'authenticated',
    });
    cloudinaryMock.deleteFile.mockResolvedValue(undefined);
    cloudinaryMock.generateSignedUrl.mockReturnValue(
      'https://res.cloudinary.com/demo/signed-url'
    );

    prismaMock.pet.findFirst.mockImplementation(
      async ({ where }: { where: { id: string; userId: string } }) => {
        if (where.id === PET_A && where.userId === USER_A) return petARecord;
        if (where.id === PET_B && where.userId === USER_B) {
          return { ...petARecord, id: PET_B, userId: USER_B };
        }
        return null;
      }
    );

    prismaMock.nutritionPlan.findFirst.mockImplementation(
      async ({
        where,
      }: {
        where: { id: string; petId: string; pet?: { userId: string } };
      }) => {
        if (
          where.id === NP_A &&
          where.petId === PET_A &&
          where.pet?.userId === USER_A
        ) {
          return nutritionARecord;
        }
        return null;
      }
    );

    prismaMock.healthRecord.findFirst.mockImplementation(
      async ({
        where,
      }: {
        where: { id: string; petId: string; pet?: { userId: string } };
      }) => {
        if (
          where.id === HR_A &&
          where.petId === PET_A &&
          where.pet?.userId === USER_A
        ) {
          return healthRecordA;
        }
        return null;
      }
    );
  });

  describe('Mascotas (/api/v1/pets)', () => {
    it('no revela si una mascota pertenece a otro usuario vs si no existe', async () => {
      const foreignRes = await request(app)
        .get(`/api/v1/pets/${PET_A}`)
        .set('Authorization', `Bearer ${tokenB}`);
      const missingRes = await request(app)
        .get(`/api/v1/pets/${PET_MISSING}`)
        .set('Authorization', `Bearer ${tokenB}`);

      expect(foreignRes.status).toBe(404);
      expect(missingRes.status).toBe(404);
      expect(foreignRes.body).toEqual(missingRes.body);
      expect(foreignRes.body.error.code).toBe('PET_NOT_FOUND');
    });

    it('impide que usuario B modifique o elimine la mascota de usuario A', async () => {
      const putRes = await request(app)
        .put(`/api/v1/pets/${PET_A}`)
        .set('Authorization', `Bearer ${tokenB}`)
        .send({ name: 'Hack' });
      const delRes = await request(app)
        .delete(`/api/v1/pets/${PET_A}`)
        .set('Authorization', `Bearer ${tokenB}`);

      expect(putRes.status).toBe(404);
      expect(delRes.status).toBe(404);
      expect(putRes.body.error.code).toBe('PET_NOT_FOUND');
      expect(delRes.body.error.code).toBe('PET_NOT_FOUND');
      expect(prismaMock.pet.update).not.toHaveBeenCalled();
      expect(prismaMock.pet.delete).not.toHaveBeenCalled();
    });
  });

  describe('Planes nutricionales (/api/v1/pets/:petId/nutrition)', () => {
    it('exige autenticación', async () => {
      const res = await request(app).get(
        `/api/v1/pets/${PET_A}/nutrition/${NP_A}`
      );
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('AUTH_TOKEN_REQUIRED');
    });

    it('permite al dueño consultar GET /:nutritionId', async () => {
      const res = await request(app)
        .get(`/api/v1/pets/${PET_A}/nutrition/${NP_A}`)
        .set('Authorization', `Bearer ${tokenA}`);

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(NP_A);
    });

    it('retorna 404 PET_NOT_FOUND idéntico ante mascota ajena o inexistente', async () => {
      const foreignGet = await request(app)
        .get(`/api/v1/pets/${PET_A}/nutrition/${NP_A}`)
        .set('Authorization', `Bearer ${tokenB}`);
      const missingGet = await request(app)
        .get(`/api/v1/pets/${PET_MISSING}/nutrition/${NP_MISSING}`)
        .set('Authorization', `Bearer ${tokenB}`);
      const foreignPost = await request(app)
        .post(`/api/v1/pets/${PET_A}/nutrition`)
        .set('Authorization', `Bearer ${tokenB}`)
        .send({
          dietType: 'BALANCED',
          foodDescription: 'Test',
          feedingTimes: ['08:00'],
          reminderActive: false,
        });
      const foreignPut = await request(app)
        .put(`/api/v1/pets/${PET_A}/nutrition/${NP_A}`)
        .set('Authorization', `Bearer ${tokenB}`)
        .send({ portionGrams: 100 });
      const foreignDel = await request(app)
        .delete(`/api/v1/pets/${PET_A}/nutrition/${NP_A}`)
        .set('Authorization', `Bearer ${tokenB}`);

      expect(foreignGet.status).toBe(404);
      expect(foreignGet.body).toEqual(missingGet.body);
      expect(foreignGet.body.error.code).toBe('PET_NOT_FOUND');
      expect(foreignPost.status).toBe(404);
      expect(foreignPut.status).toBe(404);
      expect(foreignDel.status).toBe(404);
      expect(prismaMock.nutritionPlan.create).not.toHaveBeenCalled();
      expect(prismaMock.nutritionPlan.update).not.toHaveBeenCalled();
      expect(prismaMock.nutritionPlan.delete).not.toHaveBeenCalled();
    });

    it('no revela un plan ajeno consultado bajo una mascota propia', async () => {
      const foreignChild = await request(app)
        .get(`/api/v1/pets/${PET_B}/nutrition/${NP_A}`)
        .set('Authorization', `Bearer ${tokenB}`);
      const missingChild = await request(app)
        .get(`/api/v1/pets/${PET_B}/nutrition/${NP_MISSING}`)
        .set('Authorization', `Bearer ${tokenB}`);

      expect(foreignChild.status).toBe(404);
      expect(missingChild.status).toBe(404);
      expect(foreignChild.body).toEqual(missingChild.body);
      expect(foreignChild.body.error.code).toBe('NUTRITION_PLAN_NOT_FOUND');
    });
  });

  describe('Registros médicos y archivos adjuntos', () => {
    it('no revela registros ajenos bajo mascota ajena ni bajo mascota propia', async () => {
      const foreignPetRes = await request(app)
        .get(`/api/v1/pets/${PET_A}/health-records/${HR_A}`)
        .set('Authorization', `Bearer ${tokenB}`);
      const missingPetRes = await request(app)
        .get(`/api/v1/pets/${PET_MISSING}/health-records/${HR_MISSING}`)
        .set('Authorization', `Bearer ${tokenB}`);
      const foreignChildRes = await request(app)
        .get(`/api/v1/pets/${PET_B}/health-records/${HR_A}`)
        .set('Authorization', `Bearer ${tokenB}`);
      const missingChildRes = await request(app)
        .get(`/api/v1/pets/${PET_B}/health-records/${HR_MISSING}`)
        .set('Authorization', `Bearer ${tokenB}`);

      expect(foreignPetRes.status).toBe(404);
      expect(foreignPetRes.body).toEqual(missingPetRes.body);
      expect(foreignPetRes.body.error.code).toBe('PET_NOT_FOUND');

      expect(foreignChildRes.status).toBe(404);
      expect(foreignChildRes.body).toEqual(missingChildRes.body);
      expect(foreignChildRes.body.error.code).toBe('HEALTH_RECORD_NOT_FOUND');
    });

    it('impide subir un archivo a una mascota o registro ajeno sin llamar a Cloudinary', async () => {
      const postRes = await request(app)
        .post(`/api/v1/pets/${PET_A}/health-records`)
        .set('Authorization', `Bearer ${tokenB}`)
        .field('type', 'VACCINE')
        .field('title', 'Intrusión')
        .field('appliedDate', '2026-12-20')
        .attach('attachment', Buffer.from('%PDF-1.4 fake'), {
          filename: 'mal.pdf',
          contentType: 'application/pdf',
        });

      const putRes = await request(app)
        .put(`/api/v1/pets/${PET_B}/health-records/${HR_A}`)
        .set('Authorization', `Bearer ${tokenB}`)
        .field('title', 'Intrusión PUT')
        .attach('attachment', Buffer.from('%PDF-1.4 fake'), {
          filename: 'mal2.pdf',
          contentType: 'application/pdf',
        });

      expect(postRes.status).toBe(404);
      expect(postRes.body.error.code).toBe('PET_NOT_FOUND');
      expect(putRes.status).toBe(404);
      expect(putRes.body.error.code).toBe('HEALTH_RECORD_NOT_FOUND');
      expect(cloudinaryMock.uploadFile).not.toHaveBeenCalled();
    });

    it('no sube el archivo a Cloudinary si falla la validación del body', async () => {
      const res = await request(app)
        .post(`/api/v1/pets/${PET_A}/health-records`)
        .set('Authorization', `Bearer ${tokenA}`)
        .field('type', 'VET_VISIT')
        .field('title', 'Sin motivo')
        .field('appliedDate', '2026-12-20')
        .attach('attachment', Buffer.from('%PDF-1.4 temp'), {
          filename: 'temp.pdf',
          contentType: 'application/pdf',
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(cloudinaryMock.uploadFile).not.toHaveBeenCalled();
    });

    it('sube el adjunto a Cloudinary y lo asocia al registro del dueño', async () => {
      prismaMock.healthRecord.create.mockImplementation(
        async ({ data }: { data: Record<string, unknown> }) => ({
          ...healthRecordA,
          ...data,
          createdAt: now,
          updatedAt: now,
        })
      );

      const res = await request(app)
        .post(`/api/v1/pets/${PET_A}/health-records`)
        .set('Authorization', `Bearer ${tokenA}`)
        .field('type', 'VACCINE')
        .field('title', 'Con adjunto')
        .field('appliedDate', '2026-12-20')
        .attach('attachment', Buffer.from('%PDF-1.4 ok'), {
          filename: 'receta.pdf',
          contentType: 'application/pdf',
        });

      expect(res.status).toBe(201);
      expect(cloudinaryMock.uploadFile).toHaveBeenCalledWith(
        expect.any(Buffer),
        'health-records'
      );
      expect(prismaMock.healthRecord.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          attachmentUrl: cloudinaryPdfUrl,
          attachmentPublicId: cloudinaryPublicId,
        }),
      });
    });

    it('rechaza inyectar rutas internas /uploads/ vía JSON', async () => {
      const postRes = await request(app)
        .post(`/api/v1/pets/${PET_A}/health-records`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          type: 'VACCINE',
          title: 'Secuestro de archivo',
          appliedDate: '2026-12-20',
          attachmentUrl: '/uploads/health-records/archivo-victima.pdf',
        });

      expect(postRes.status).toBe(400);
      expect(postRes.body.error.code).toBe('VALIDATION_ERROR');
      expect(prismaMock.healthRecord.create).not.toHaveBeenCalled();
    });

    it('sirve una URL firmada solo al dueño autenticado', async () => {
      prismaMock.healthRecord.findFirst.mockImplementation(
        async ({
          where,
        }: {
          where: { id: string; petId: string; pet?: { userId: string } };
        }) => {
          if (
            where.id === HR_A &&
            where.petId === PET_A &&
            where.pet?.userId === USER_A
          ) {
            return {
              ...healthRecordA,
              attachmentUrl: cloudinaryPdfUrl,
              attachmentPublicId: cloudinaryPublicId,
            };
          }
          return null;
        }
      );

      const unauthRes = await request(app).get(
        `/api/v1/pets/${PET_A}/health-records/${HR_A}/attachment`
      );
      expect(unauthRes.status).toBe(401);

      const foreignRes = await request(app)
        .get(`/api/v1/pets/${PET_A}/health-records/${HR_A}/attachment`)
        .set('Authorization', `Bearer ${tokenB}`);
      expect(foreignRes.status).toBe(404);
      expect(foreignRes.body.error.code).toBe('PET_NOT_FOUND');

      const ownerRes = await request(app)
        .get(`/api/v1/pets/${PET_A}/health-records/${HR_A}/attachment`)
        .set('Authorization', `Bearer ${tokenA}`);
      expect(ownerRes.status).toBe(200);
      expect(ownerRes.body).toEqual({
        url: 'https://res.cloudinary.com/demo/signed-url',
        expiresIn: 300,
      });
      expect(cloudinaryMock.generateSignedUrl).toHaveBeenCalledWith(
        cloudinaryPublicId,
        'pdf'
      );
    });

    it('responde 404 ATTACHMENT_NOT_FOUND si el registro no tiene adjunto', async () => {
      const res = await request(app)
        .get(`/api/v1/pets/${PET_A}/health-records/${HR_A}/attachment`)
        .set('Authorization', `Bearer ${tokenA}`);

      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('ATTACHMENT_NOT_FOUND');
    });
  });
});
