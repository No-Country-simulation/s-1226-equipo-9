import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

vi.mock('../src/config/database.js', () => ({
  prisma: prismaMock,
}));

import app from '../src/app.js';

interface CreateUserArgs {
  data: {
    name: string;
    email: string;
    passwordHash: string;
  };
  select: {
    id: boolean;
    name: boolean;
    email: boolean;
    tokenVersion: boolean;
  };
}

const validPayload = {
  name: 'Aracely',
  email: 'aracely@example.com',
  password: 'Password123!',
};

const getCreateArgs = (): CreateUserArgs => {
  const [args] = prismaMock.user.create.mock.calls[0] as [CreateUserArgs];
  return args;
};

describe('POST /api/v1/auth/register', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue({
      id: 'user-1',
      name: 'Aracely',
      email: 'aracely@example.com',
      tokenVersion: 0,
    });
  });

  it('registra un usuario y devuelve 201 con usuario y token', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({
      name: '  Aracely  ',
      email: '  Aracely@Example.com  ',
      password: 'Password123!',
    });

    expect(response.status).toBe(201);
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
      select: { id: true },
    });

    const createArgs = getCreateArgs();

    expect(createArgs.data.name).toBe('Aracely');
    expect(createArgs.data.email).toBe('aracely@example.com');
    expect(createArgs.data.passwordHash).not.toBe(validPayload.password);
    expect(createArgs.data.passwordHash.startsWith('$2')).toBe(true);
    expect(
      await bcrypt.compare(validPayload.password, createArgs.data.passwordHash)
    ).toBe(true);
    expect(createArgs.select).toEqual({
      id: true,
      name: true,
      email: true,
      tokenVersion: true,
    });
  });

  it('firma un token JWT con el id del usuario, la versión y la expiración configurada', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send(validPayload);

    const decoded = jwt.verify(
      response.body.token as string,
      process.env.JWT_SECRET as string
    );

    expect(decoded).toMatchObject({ sub: 'user-1', tokenVersion: 0 });
    expect(typeof decoded).toBe('object');

    if (typeof decoded === 'object' && decoded.exp && decoded.iat) {
      expect(decoded.exp - decoded.iat).toBe(60 * 60);
    }
  });

  it('no expone la contraseña ni el hash en la respuesta', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send(validPayload);

    expect(response.status).toBe(201);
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

  it.each([
    ['demasiado corta', 'Ab1'],
    ['sin mayúscula', 'password123'],
    ['sin minúscula', 'PASSWORD123'],
    ['sin número', 'PasswordABC'],
  ])('rechaza una contraseña %s con 400', async (_case, password) => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...validPayload, password });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'password' })])
    );
    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('rechaza un correo con formato inválido con 400', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...validPayload, email: 'correo-invalido' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'email' })])
    );
    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('rechaza un nombre vacío con 400', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...validPayload, name: '   ' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'name' })])
    );
    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('rechaza campos faltantes con 400', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({});

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('rechaza un correo ya registrado con 409', async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: 'existing-user' });

    const response = await request(app)
      .post('/api/v1/auth/register')
      .send(validPayload);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: {
        code: 'EMAIL_ALREADY_REGISTERED',
        message: 'El correo ya está registrado',
      },
    });
    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('responde 409 si la base de datos detecta el correo duplicado en concurrencia', async () => {
    prismaMock.user.create.mockRejectedValue({ code: 'P2002' });

    const response = await request(app)
      .post('/api/v1/auth/register')
      .send(validPayload);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EMAIL_ALREADY_REGISTERED');
  });

  it('responde 400 ante un JSON inválido', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .set('Content-Type', 'application/json')
      .send('{"name":');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_JSON');
  });

  it('responde 500 sin filtrar detalles internos ante un error inesperado', async () => {
    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);

    prismaMock.user.create.mockRejectedValue(
      new Error('detalle interno de la base de datos')
    );

    const response = await request(app)
      .post('/api/v1/auth/register')
      .send(validPayload);

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Error interno del servidor',
      },
    });
    expect(JSON.stringify(response.body)).not.toContain(
      'detalle interno de la base de datos'
    );

    consoleErrorSpy.mockRestore();
  });
});
