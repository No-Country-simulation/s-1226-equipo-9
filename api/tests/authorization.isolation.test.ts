import fs from 'node:fs/promises';
import path from 'node:path';
import request from 'supertest';
import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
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
}));

vi.mock('../src/config/database.js', () => ({
  prisma: prismaMock,
}));

import app from '../src/app.js';
import { HEALTH_RECORDS_UPLOAD_DIR } from '../src/services/attachment-storage.service.js';
import { signAuthToken } from '../src/utils/jwt.js';

const USER_A = 'user-a';
const USER_B = 'user-b';
const PET_A = 'pet-a';
const PET_B = 'pet-b';
const PET_MISSING = 'pet-missing';
const NP_A = 'np-a';
const NP_MISSING = 'np-missing';
const HR_A = 'hr-a';
const HR_MISSING = 'hr-missing';

const tokenA = signAuthToken(USER_A);
const tokenB = signAuthToken(USER_B);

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
  createdAt: now,
  updatedAt: now,
};

const listUploadFiles = async (): Promise<string[]> => {
  await fs.mkdir(HEALTH_RECORDS_UPLOAD_DIR, { recursive: true });
  return fs.readdir(HEALTH_RECORDS_UPLOAD_DIR);
};

const createdFiles: string[] = [];

describe('Autorización y aislamiento de datos entre usuarios ([BE-012])', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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

  afterEach(async () => {
    await Promise.all(
      createdFiles.splice(0).map(async (filePath) => {
        try {
          await fs.unlink(filePath);
        } catch {
          // ya eliminado
        }
      })
    );
  });

  afterAll(async () => {
    await Promise.all(
      createdFiles.splice(0).map(async (filePath) => {
        try {
          await fs.unlink(filePath);
        } catch {
          // ya eliminado
        }
      })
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

    it('impide subir archivo en POST o PUT hacia una mascota o registro ajeno sin escribir a disco', async () => {
      const before = new Set(await listUploadFiles());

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

      const after = await listUploadFiles();
      const added = after.filter((f) => !before.has(f));

      expect(postRes.status).toBe(404);
      expect(postRes.body.error.code).toBe('PET_NOT_FOUND');
      expect(putRes.status).toBe(404);
      expect(putRes.body.error.code).toBe('HEALTH_RECORD_NOT_FOUND');
      expect(added).toEqual([]);
    });

    it('limpia el archivo temporal cuando falla la validación en POST multipart', async () => {
      const before = new Set(await listUploadFiles());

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

      const after = await listUploadFiles();
      const added = after.filter((f) => !before.has(f));

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(added).toEqual([]);
    });

    it('asigna extensión desde MIME allowlist y no desde originalname', async () => {
      const before = new Set(await listUploadFiles());
      prismaMock.healthRecord.create.mockImplementation(
        async ({ data }: { data: { attachmentUrl: string | null } }) => ({
          ...healthRecordA,
          attachmentUrl: data.attachmentUrl,
        })
      );

      const res = await request(app)
        .post(`/api/v1/pets/${PET_A}/health-records`)
        .set('Authorization', `Bearer ${tokenA}`)
        .field('type', 'VACCINE')
        .field('title', 'Con adjunto')
        .field('appliedDate', '2026-12-20')
        .attach('attachment', Buffer.from('%PDF-1.4 ok'), {
          filename: 'evil.html',
          contentType: 'application/pdf',
        });

      const after = await listUploadFiles();
      const added = after.filter((f) => !before.has(f));
      for (const name of added) {
        createdFiles.push(path.join(HEALTH_RECORDS_UPLOAD_DIR, name));
      }

      expect(res.status).toBe(201);
      expect(res.body.attachmentUrl).toBe(
        `/api/v1/pets/${PET_A}/health-records/${HR_A}/attachment`
      );
      expect(added).toHaveLength(1);
      expect(added[0].endsWith('.pdf')).toBe(true);
    });

    it('responde 413 FILE_TOO_LARGE si el archivo supera 10 MB', async () => {
      const oversize = Buffer.alloc(10 * 1024 * 1024 + 1, 1);
      const res = await request(app)
        .post(`/api/v1/pets/${PET_A}/health-records`)
        .set('Authorization', `Bearer ${tokenA}`)
        .field('type', 'VACCINE')
        .field('title', 'Grande')
        .field('appliedDate', '2026-12-20')
        .attach('attachment', oversize, {
          filename: 'huge.pdf',
          contentType: 'application/pdf',
        });

      expect(res.status).toBe(413);
      expect(res.body.error.code).toBe('FILE_TOO_LARGE');
    });

    it('rechaza inyectar rutas internas /uploads/ vía JSON', async () => {
      const postRes = await request(app)
        .post(`/api/v1/pets/${PET_B}/health-records`)
        .set('Authorization', `Bearer ${tokenB}`)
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

    it('no expone /uploads estáticamente y sirve el adjunto solo al dueño autenticado', async () => {
      await fs.mkdir(HEALTH_RECORDS_UPLOAD_DIR, { recursive: true });
      const fileName = `isolation-${Date.now()}.pdf`;
      const fullPath = path.join(HEALTH_RECORDS_UPLOAD_DIR, fileName);
      await fs.writeFile(fullPath, '%PDF-1.4 secreto');
      createdFiles.push(fullPath);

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
              attachmentUrl: `/uploads/health-records/${fileName}`,
            };
          }
          return null;
        }
      );

      // Ruta estática pública deshabilitada
      const staticRes = await request(app).get(
        `/uploads/health-records/${fileName}`
      );
      expect(staticRes.status).toBe(404);

      // Sin token
      const unauthRes = await request(app).get(
        `/api/v1/pets/${PET_A}/health-records/${HR_A}/attachment`
      );
      expect(unauthRes.status).toBe(401);

      // Usuario ajeno
      const foreignRes = await request(app)
        .get(`/api/v1/pets/${PET_A}/health-records/${HR_A}/attachment`)
        .set('Authorization', `Bearer ${tokenB}`);
      expect(foreignRes.status).toBe(404);
      expect(foreignRes.body.error.code).toBe('PET_NOT_FOUND');

      // Dueño en modo inline
      const ownerRes = await request(app)
        .get(`/api/v1/pets/${PET_A}/health-records/${HR_A}/attachment`)
        .set('Authorization', `Bearer ${tokenA}`);
      expect(ownerRes.status).toBe(200);
      expect(ownerRes.headers['x-content-type-options']).toBe('nosniff');
      expect(ownerRes.headers['content-disposition']).toBe(
        `inline; filename="${fileName}"`
      );

      // Dueño en modo descarga
      const downloadRes = await request(app)
        .get(
          `/api/v1/pets/${PET_A}/health-records/${HR_A}/attachment?download=true`
        )
        .set('Authorization', `Bearer ${tokenA}`);
      expect(downloadRes.status).toBe(200);
      expect(downloadRes.headers['content-disposition']).toBe(
        `attachment; filename="${fileName}"`
      );
    });
  });
});
