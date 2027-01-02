import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    user: {
      findUnique: vi.fn(),
    },
  },
}));

vi.mock('../src/config/database.js', () => ({
  prisma: prismaMock,
}));

import app from '../src/app.js';

const validPayload = {
  email: 'aracely@example.com',
  password: 'Password123!',
};

let passwordHash: string;

beforeAll(async () => {
  passwordHash = await bcrypt.hash(validPayload.password, 12);
});

beforeEach(() => {
  vi.clearAllMocks();

  prismaMock.user.findUnique.mockResolvedValue({
    id: 'user-1',
    name: 'Aracely',
    email: 'aracely@example.com',
    passwordHash,
    tokenVersion: 0,
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('POST /api/v1/auth/login', () => {
  it('inicia sesión y devuelve 200 con usuario y token', async () => {
    const response = await request(app).post('/api/v1/auth/login').send({
      email: '  Aracely@Example.com  ',
      password: validPayload.password,
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      user: {
        id: 'user-1',
        name: 'Aracely',
        email: 'aracely@example.com',
      },
      token: expect.any(String),
    });

    expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'aracely@example.com' },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        tokenVersion: true,
      },
    });
  });

  it('firma un token JWT con el id del usuario, la versión y la expiración configurada', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send(validPayload);

    const decoded = jwt.verify(
      response.body.token as string,
      process.env.JWT_SECRET as string
    );

    expect(typeof decoded).toBe('object');
    expect(decoded).toMatchObject({ sub: 'user-1', tokenVersion: 0 });

    if (typeof decoded === 'object' && decoded.exp && decoded.iat) {
      expect(decoded.exp - decoded.iat).toBe(60 * 60);
    }
  });

  it('no expone la contraseña ni el hash en la respuesta', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send(validPayload);

    expect(response.status).toBe(200);
    expect(response.body).not.toHaveProperty('password');
    expect(response.body).not.toHaveProperty('passwordHash');
    expect(response.body.user).not.toHaveProperty('password');
    expect(response.body.user).not.toHaveProperty('passwordHash');
    expect(Object.keys(response.body.user).sort()).toEqual([
      'email',
      'id',
      'name',
    ]);
  });

  it('responde 401 con el mensaje genérico ante una contraseña incorrecta', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ ...validPayload, password: 'WrongPassword123!' });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'Correo o contraseña incorrectos',
      },
    });
    expect(response.body).not.toHaveProperty('token');
  });

  it('responde 401 ante un correo inexistente y compara contra un hash dummy', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    const compareSpy = vi.spyOn(bcrypt, 'compare');

    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ ...validPayload, email: 'no-existe@example.com' });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(compareSpy).toHaveBeenCalledTimes(1);
  });

  it('devuelve exactamente la misma respuesta para correo inexistente y contraseña incorrecta', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce(null);

    const missingEmailResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({ ...validPayload, email: 'no-existe@example.com' });

    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: 'user-1',
      name: 'Aracely',
      email: 'aracely@example.com',
      passwordHash,
      tokenVersion: 0,
    });

    const wrongPasswordResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({ ...validPayload, password: 'WrongPassword123!' });

    expect(missingEmailResponse.status).toBe(401);
    expect(wrongPasswordResponse.status).toBe(401);
    expect(missingEmailResponse.body).toEqual(wrongPasswordResponse.body);
    expect(missingEmailResponse.body.error.message).toBe(
      'Correo o contraseña incorrectos'
    );
  });

  it.each([
    ['correo inválido', { ...validPayload, email: 'correo-invalido' }, 'email'],
    ['contraseña vacía', { ...validPayload, password: '' }, 'password'],
    ['contraseña faltante', { email: validPayload.email }, 'password'],
    [
      'contraseña mayor a 50 caracteres',
      { ...validPayload, password: `A1${'a'.repeat(50)}` },
      'password',
    ],
  ])('responde 400 ante %s', async (_case, payload, field) => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send(payload);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field })])
    );
    expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
  });
});
