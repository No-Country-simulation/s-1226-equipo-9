import express from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import app from '../src/app.js';
import { authenticate } from '../src/middlewares/authenticate.js';
import { errorHandler } from '../src/middlewares/errorHandler.js';

const JWT_SECRET = process.env.JWT_SECRET as string;

const createTestApp = () => {
  const testApp = express();

  testApp.get('/protected', authenticate, (req, res) => {
    res.status(200).json({ userId: req.userId });
  });

  testApp.use(errorHandler);

  return testApp;
};

const createToken = (
  payload: object = { sub: 'user-1' },
  expiresIn: SignOptions['expiresIn'] = '1h'
): string => {
  return jwt.sign(payload, JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn,
  });
};

describe('middleware authenticate', () => {
  it('permite el acceso con un JWT válido e inyecta userId', async () => {
    const token = createToken();

    const response = await request(createTestApp())
      .get('/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ userId: 'user-1' });
  });

  it('acepta el esquema Bearer sin distinguir mayúsculas', async () => {
    const token = createToken();

    const response = await request(createTestApp())
      .get('/protected')
      .set('Authorization', `bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ userId: 'user-1' });
  });

  it('responde 401 cuando falta el header Authorization', async () => {
    const response = await request(createTestApp()).get('/protected');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: {
        code: 'AUTH_TOKEN_REQUIRED',
        message: 'Token de autenticación requerido',
      },
    });
  });

  it.each([
    'Bearer',
    'Bearer ',
    'Token abc',
    'Basic abc',
    'Bearer token extra',
  ])('responde 401 ante un formato inválido: %s', async (authorization) => {
    const response = await request(createTestApp())
      .get('/protected')
      .set('Authorization', authorization);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: {
        code: 'INVALID_AUTH_FORMAT',
        message: 'Formato de autenticación inválido. Use Bearer <token>',
      },
    });
  });

  it('responde 401 ante un token manipulado', async () => {
    const token = createToken();
    const [header, payload, signature] = token.split('.');
    const decodedPayload = JSON.parse(
      Buffer.from(payload, 'base64url').toString()
    );
    decodedPayload.sub = 'attacker';

    const tamperedPayload = Buffer.from(
      JSON.stringify(decodedPayload)
    ).toString('base64url');
    const tamperedToken = `${header}.${tamperedPayload}.${signature}`;

    const response = await request(createTestApp())
      .get('/protected')
      .set('Authorization', `Bearer ${tamperedToken}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: {
        code: 'INVALID_TOKEN',
        message: 'Token inválido o expirado',
      },
    });
  });

  it('responde 401 ante un token expirado', async () => {
    const expiredToken = jwt.sign(
      {
        sub: 'user-1',
        exp: Math.floor(Date.now() / 1000) - 60,
      },
      JWT_SECRET,
      { algorithm: 'HS256' }
    );

    const response = await request(createTestApp())
      .get('/protected')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: {
        code: 'INVALID_TOKEN',
        message: 'Token inválido o expirado',
      },
    });
  });

  it('responde 401 ante un token firmado con otro secreto', async () => {
    const token = jwt.sign({ sub: 'user-1' }, 'otro-secreto', {
      algorithm: 'HS256',
      expiresIn: '1h',
    });

    const response = await request(createTestApp())
      .get('/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('INVALID_TOKEN');
  });

  it('responde 401 ante un token sin subject', async () => {
    const token = createToken({ email: 'sin-sub@example.com' });

    const response = await request(createTestApp())
      .get('/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('INVALID_TOKEN');
  });

  it('mantiene /health como ruta pública sin Authorization', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('mantiene /api/v1/auth/login como ruta pública sin Authorization', async () => {
    const response = await request(app).post('/api/v1/auth/login').send({});

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});
