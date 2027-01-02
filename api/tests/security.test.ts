import express from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';

const { prismaMock } = vi.hoisted(() => {
  process.env.RATE_LIMIT_LOGIN_MAX = '2';
  process.env.RATE_LIMIT_REGISTER_MAX = '2';
  process.env.RATE_LIMIT_FORGOT_MAX = '2';
  process.env.RATE_LIMIT_RESET_MAX = '2';

  return {
    prismaMock: {
      user: {
        findUnique: vi.fn().mockResolvedValue({ tokenVersion: 0 }),
      },
    },
  };
});

vi.mock('../src/config/database.js', () => ({
  prisma: prismaMock,
}));

import app from '../src/app.js';

import { createRateLimiter } from '../src/middlewares/rateLimit.js';

import { signAuthToken } from '../src/utils/jwt.js';

describe('API security', () => {
  it('should include security headers', async () => {
    const response = await request(app).get('/health');

    expect(response.headers['x-content-type-options']).toBe('nosniff');

    expect(response.headers['x-frame-options']).toBeDefined();

    expect(response.headers['content-security-policy']).toBeDefined();

    expect(response.headers['x-powered-by']).toBeUndefined();
  });

  it('should allow trusted CORS origins', async () => {
    const response = await request(app)
      .get('/health')
      .set('Origin', 'http://localhost:5173');

    expect(response.headers['access-control-allow-origin']).toBe(
      'http://localhost:5173'
    );
  });

  it('should not authorize unknown CORS origins', async () => {
    const response = await request(app)
      .get('/health')
      .set('Origin', 'https://example.vercel.app');

    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('should reject invalid UUID parameters', async () => {
    const token = signAuthToken('user-1', 0);

    const response = await request(app)
      .get('/api/v1/pets/invalid-id')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('should reject oversized JSON bodies', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        content: 'a'.repeat(150 * 1024),
      });

    expect(response.status).toBe(413);
    expect(response.body.error.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it.each(['login', 'register', 'forgot-password', 'reset-password'])(
    'should rate limit %s requests',
    async (endpoint) => {
      const url = `/api/v1/auth/${endpoint}`;

      for (let i = 0; i < 2; i++) {
        const response = await request(app).post(url).send({});

        expect(response.status).toBe(400);
      }

      const response = await request(app).post(url).send({});

      expect(response.status).toBe(429);
      expect(response.body.error.code).toBe('TOO_MANY_REQUESTS');

      expect(response.headers['retry-after']).toBeDefined();
    }
  );

  it('should enforce general request limits', async () => {
    const testApp = express();

    testApp.use('/api/v1', createRateLimiter(60_000, 2));

    testApp.get('/api/v1/test', (_req, res) => {
      res.sendStatus(200);
    });

    await request(testApp).get('/api/v1/test').expect(200);

    await request(testApp).get('/api/v1/test').expect(200);

    await request(testApp).get('/api/v1/test').expect(429);
  });

  it('should keep Swagger available', async () => {
    await request(app).get('/api-docs/').expect(200);

    await request(app).get('/api-docs.json').expect(200);
  });
});
