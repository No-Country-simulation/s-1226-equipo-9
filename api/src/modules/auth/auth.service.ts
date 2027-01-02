import bcrypt from 'bcrypt';

import { prisma } from '../../config/database.js';
import { AppError } from '../../errors/AppError.js';
import { normalizeEmail } from '../../utils/normalizeEmail.js';
import { signAuthToken } from '../../utils/jwt.js';

import type { LoginInput, RegisterInput } from './auth.validation.js';

const BCRYPT_ROUNDS = 12;

const EMAIL_ALREADY_REGISTERED_MESSAGE = 'El correo ya está registrado';
const INVALID_CREDENTIALS_MESSAGE = 'Correo o contraseña incorrectos';

const DUMMY_PASSWORD_HASH =
  '$2b$12$DqEhBgayEGLrEznarKGBY.EIb6iOQWAmx6LnFyWKUT0eoecoHOLwu';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResult {
  user: PublicUser;
  token: string;
}

const isUniqueConstraintError = (error: unknown): boolean => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2002'
  );
};

export const registerUser = async (
  input: RegisterInput
): Promise<AuthResult> => {
  const email = normalizeEmail(input.email);
  const name = input.name.trim();

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    throw new AppError(
      409,
      'EMAIL_ALREADY_REGISTERED',
      EMAIL_ALREADY_REGISTERED_MESSAGE
    );
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  try {
    const user = await prisma.user.create({
      data: { name, email, passwordHash },
      select: { id: true, name: true, email: true, tokenVersion: true },
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      token: signAuthToken(user.id, user.tokenVersion),
    };
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new AppError(
        409,
        'EMAIL_ALREADY_REGISTERED',
        EMAIL_ALREADY_REGISTERED_MESSAGE
      );
    }

    throw error;
  }
};

export const loginUser = async (input: LoginInput): Promise<AuthResult> => {
  const email = normalizeEmail(input.email);

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      passwordHash: true,
      tokenVersion: true,
    },
  });

  const passwordMatches = await bcrypt.compare(
    input.password,
    user?.passwordHash ?? DUMMY_PASSWORD_HASH
  );

  if (!user || !passwordMatches) {
    throw new AppError(401, 'INVALID_CREDENTIALS', INVALID_CREDENTIALS_MESSAGE);
  }

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
    token: signAuthToken(user.id, user.tokenVersion),
  };
};
