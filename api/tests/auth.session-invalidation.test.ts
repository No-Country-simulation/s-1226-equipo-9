import { createHash } from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock, sendPasswordResetEmailMock } = vi.hoisted(() => ({
  prismaMock: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    passwordResetToken: {
      findUnique: vi.fn(),
      updateMany: vi.fn(),
      create: vi.fn(),
    },
    pet: {
      findMany: vi.fn(),
    },
    $transaction: vi.fn(),
  },
  sendPasswordResetEmailMock: vi.fn(),
}));

vi.mock('../src/config/database.js', () => ({
  prisma: prismaMock,
}));

vi.mock('../src/config/mailer.js', () => ({
  sendPasswordResetEmail: sendPasswordResetEmailMock,
}));

import app from '../src/app.js';

const BASE_URL = '/api/v1';
const PASSWORD = 'Password123';
const NEW_PASSWORD = 'NewPassword123';

interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  tokenVersion: number;
}

interface ResetTokenRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
}

interface UserFindUniqueArgs {
  where: { id?: string; email?: string };
  select?: Record<string, boolean>;
}

interface UserCreateArgs {
  data: { name: string; email: string; passwordHash: string };
  select?: Record<string, boolean>;
}

interface UserUpdateArgs {
  where: { id: string };
  data: {
    passwordHash?: string;
    tokenVersion?: { increment?: number };
  };
}

interface ResetTokenFindUniqueArgs {
  where: { tokenHash: string };
}

interface ResetTokenUpdateManyArgs {
  where: {
    id?: string;
    userId?: string;
    tokenHash?: string;
    usedAt?: null;
    expiresAt?: { gt: Date };
  };
  data: { usedAt: Date };
}

interface ResetTokenCreateArgs {
  data: { userId: string; tokenHash: string; expiresAt: Date };
}

const selectFields = (
  record: object,
  select?: Record<string, boolean>
): Record<string, unknown> => {
  if (!select) return { ...record };

  return Object.fromEntries(
    Object.entries(record).filter(([key]) => select[key])
  );
};

const hashResetToken = (token: string): string => {
  return createHash('sha256').update(token).digest('hex');
};

describe('Invalidación de sesiones tras restablecer contraseña ([BE-032])', () => {
  let users: Map<string, UserRecord>;
  let resetTokens: ResetTokenRecord[];
  let sentResetUrls: string[];

  const getLastResetToken = (): string => {
    const resetUrl = sentResetUrls.at(-1);
    if (!resetUrl) {
      throw new Error('No se capturó ningún enlace de recuperación');
    }

    const token = new URL(resetUrl).searchParams.get('token');
    if (!token) {
      throw new Error('El enlace de recuperación no incluye token');
    }

    return token;
  };

  const registerUser = async (
    email: string,
    name: string
  ): Promise<{ userId: string; token: string }> => {
    const response = await request(app)
      .post(`${BASE_URL}/auth/register`)
      .send({ name, email, password: PASSWORD });

    expect(response.status).toBe(201);

    return {
      userId: response.body.user.id as string,
      token: response.body.token as string,
    };
  };

  const requestResetToken = async (email: string): Promise<string> => {
    const response = await request(app)
      .post(`${BASE_URL}/auth/forgot-password`)
      .send({ email });

    expect(response.status).toBe(200);

    return getLastResetToken();
  };

  const authenticateWith = (token: string) => {
    return request(app)
      .get(`${BASE_URL}/pets`)
      .set('Authorization', `Bearer ${token}`);
  };

  beforeEach(() => {
    vi.clearAllMocks();

    users = new Map();
    resetTokens = [];
    sentResetUrls = [];

    sendPasswordResetEmailMock.mockImplementation(
      async (_to: string, resetUrl: string) => {
        sentResetUrls.push(resetUrl);
      }
    );

    prismaMock.user.findUnique.mockImplementation(
      async ({ where, select }: UserFindUniqueArgs) => {
        const user = Array.from(users.values()).find((candidate) => {
          if (where.id) return candidate.id === where.id;
          if (where.email) return candidate.email === where.email;
          return false;
        });

        if (!user) return null;

        return selectFields(user, select);
      }
    );

    prismaMock.user.create.mockImplementation(
      async ({ data, select }: UserCreateArgs) => {
        const user: UserRecord = {
          id: `user-${users.size + 1}`,
          name: data.name,
          email: data.email,
          passwordHash: data.passwordHash,
          tokenVersion: 0,
        };

        users.set(user.id, user);

        return selectFields(user, select);
      }
    );

    prismaMock.user.update.mockImplementation(
      async ({ where, data }: UserUpdateArgs) => {
        const user = users.get(where.id);
        if (!user) throw new Error('Usuario no encontrado');

        if (data.passwordHash !== undefined) {
          user.passwordHash = data.passwordHash;
        }
        if (data.tokenVersion?.increment) {
          user.tokenVersion += data.tokenVersion.increment;
        }

        return { ...user };
      }
    );

    prismaMock.passwordResetToken.findUnique.mockImplementation(
      async ({ where }: ResetTokenFindUniqueArgs) => {
        const token = resetTokens.find(
          (candidate) => candidate.tokenHash === where.tokenHash
        );

        return token ? { ...token } : null;
      }
    );

    prismaMock.passwordResetToken.updateMany.mockImplementation(
      async ({ where, data }: ResetTokenUpdateManyArgs) => {
        let count = 0;

        for (const token of resetTokens) {
          if (where.id && token.id !== where.id) continue;
          if (where.userId && token.userId !== where.userId) continue;
          if (where.tokenHash && token.tokenHash !== where.tokenHash) continue;
          if (where.usedAt === null && token.usedAt !== null) continue;
          if (where.expiresAt?.gt && token.expiresAt <= where.expiresAt.gt) {
            continue;
          }

          token.usedAt = data.usedAt;
          count += 1;
        }

        return { count };
      }
    );

    prismaMock.passwordResetToken.create.mockImplementation(
      async ({ data }: ResetTokenCreateArgs) => {
        const token: ResetTokenRecord = {
          id: `reset-${resetTokens.length + 1}`,
          userId: data.userId,
          tokenHash: data.tokenHash,
          expiresAt: data.expiresAt,
          usedAt: null,
        };

        resetTokens.push(token);

        return { ...token };
      }
    );

    prismaMock.pet.findMany.mockResolvedValue([]);

    prismaMock.$transaction.mockImplementation(
      async (callback: (tx: typeof prismaMock) => Promise<unknown>) => {
        const usersSnapshot: Map<string, UserRecord> = new Map(
          Array.from(users.entries()).map(([id, user]) => [id, { ...user }])
        );
        const resetTokensSnapshot = resetTokens.map((token) => ({ ...token }));

        try {
          return await callback(prismaMock);
        } catch (error) {
          users = usersSnapshot;
          resetTokens = resetTokensSnapshot;
          throw error;
        }
      }
    );
  });

  it('invalida tokens anteriores tras un reset exitoso y permite login con la nueva contraseña', async () => {
    const userA = await registerUser('user-a@example.com', 'Usuario A');
    const userB = await registerUser('user-b@example.com', 'Usuario B');

    expect((await authenticateWith(userA.token)).status).toBe(200);
    expect((await authenticateWith(userB.token)).status).toBe(200);

    const resetToken = await requestResetToken('user-a@example.com');

    const resetResponse = await request(app)
      .post(`${BASE_URL}/auth/reset-password`)
      .send({ token: resetToken, newPassword: NEW_PASSWORD });

    expect(resetResponse.status).toBe(200);
    expect(users.get(userA.userId)?.tokenVersion).toBe(1);

    const oldTokenResponse = await authenticateWith(userA.token);
    expect(oldTokenResponse.status).toBe(401);
    expect(oldTokenResponse.body).toEqual({
      error: {
        code: 'INVALID_TOKEN',
        message: 'Token inválido o expirado',
      },
    });

    const otherUserResponse = await authenticateWith(userB.token);
    expect(otherUserResponse.status).toBe(200);

    const oldPasswordLogin = await request(app)
      .post(`${BASE_URL}/auth/login`)
      .send({ email: 'user-a@example.com', password: PASSWORD });

    expect(oldPasswordLogin.status).toBe(401);
    expect(oldPasswordLogin.body.error.code).toBe('INVALID_CREDENTIALS');

    const newLogin = await request(app)
      .post(`${BASE_URL}/auth/login`)
      .send({ email: 'user-a@example.com', password: NEW_PASSWORD });

    expect(newLogin.status).toBe(200);
    expect(newLogin.body.token).toEqual(expect.any(String));

    const decodedToken = jwt.verify(
      newLogin.body.token as string,
      process.env.JWT_SECRET as string
    );
    expect(decodedToken).toMatchObject({
      sub: userA.userId,
      tokenVersion: 1,
    });

    expect((await authenticateWith(newLogin.body.token)).status).toBe(200);
  });

  it('invalida todos los tokens emitidos antes del reset para el mismo usuario', async () => {
    const user = await registerUser('multi@example.com', 'Multi Sesión');

    const secondLogin = await request(app)
      .post(`${BASE_URL}/auth/login`)
      .send({ email: 'multi@example.com', password: PASSWORD });

    expect(secondLogin.status).toBe(200);

    const resetToken = await requestResetToken('multi@example.com');
    const resetResponse = await request(app)
      .post(`${BASE_URL}/auth/reset-password`)
      .send({ token: resetToken, newPassword: NEW_PASSWORD });

    expect(resetResponse.status).toBe(200);
    expect((await authenticateWith(user.token)).status).toBe(401);
    expect((await authenticateWith(secondLogin.body.token)).status).toBe(401);
  });

  it('no invalida sesiones legítimas ante un token de reset inválido', async () => {
    const user = await registerUser('invalid@example.com', 'Token Inválido');

    const response = await request(app)
      .post(`${BASE_URL}/auth/reset-password`)
      .send({ token: 'token-inexistente', newPassword: NEW_PASSWORD });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_OR_EXPIRED_RESET_TOKEN');
    expect(users.get(user.userId)?.tokenVersion).toBe(0);
    expect((await authenticateWith(user.token)).status).toBe(200);
  });

  it('no invalida sesiones legítimas ante un token de reset expirado', async () => {
    const user = await registerUser('expired@example.com', 'Token Expirado');
    const resetToken = await requestResetToken('expired@example.com');

    const storedToken = resetTokens.find(
      (candidate) => candidate.tokenHash === hashResetToken(resetToken)
    );
    expect(storedToken).toBeDefined();
    storedToken!.expiresAt = new Date(Date.now() - 1000);

    const response = await request(app)
      .post(`${BASE_URL}/auth/reset-password`)
      .send({ token: resetToken, newPassword: NEW_PASSWORD });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_OR_EXPIRED_RESET_TOKEN');
    expect(users.get(user.userId)?.tokenVersion).toBe(0);
    expect((await authenticateWith(user.token)).status).toBe(200);
  });

  it('no invalida las sesiones nuevas al reutilizar un token de reset', async () => {
    const user = await registerUser('reuse@example.com', 'Token Reutilizado');
    const resetToken = await requestResetToken('reuse@example.com');

    const firstReset = await request(app)
      .post(`${BASE_URL}/auth/reset-password`)
      .send({ token: resetToken, newPassword: NEW_PASSWORD });

    expect(firstReset.status).toBe(200);
    expect(users.get(user.userId)?.tokenVersion).toBe(1);

    const newLogin = await request(app)
      .post(`${BASE_URL}/auth/login`)
      .send({ email: 'reuse@example.com', password: NEW_PASSWORD });

    expect(newLogin.status).toBe(200);
    expect((await authenticateWith(newLogin.body.token)).status).toBe(200);

    const reusedReset = await request(app)
      .post(`${BASE_URL}/auth/reset-password`)
      .send({ token: resetToken, newPassword: 'AnotherPassword123' });

    expect(reusedReset.status).toBe(400);
    expect(reusedReset.body.error.code).toBe('INVALID_OR_EXPIRED_RESET_TOKEN');
    expect(users.get(user.userId)?.tokenVersion).toBe(1);
    expect((await authenticateWith(newLogin.body.token)).status).toBe(200);
  });

  it('no invalida sesiones ante un body de reset inválido', async () => {
    const user = await registerUser('validation@example.com', 'Body Inválido');

    const response = await request(app)
      .post(`${BASE_URL}/auth/reset-password`)
      .send({ token: 'cualquier-token', newPassword: 'weak' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(users.get(user.userId)?.tokenVersion).toBe(0);
    expect((await authenticateWith(user.token)).status).toBe(200);

    const storedPasswordHash = users.get(user.userId)?.passwordHash;
    expect(await bcrypt.compare(PASSWORD, storedPasswordHash as string)).toBe(
      true
    );
  });
});
