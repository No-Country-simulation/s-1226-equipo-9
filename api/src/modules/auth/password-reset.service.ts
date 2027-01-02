import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcrypt';

import { prisma } from '../../config/database.js';
import { env } from '../../config/env.js';
import { sendPasswordResetEmail } from '../../config/mailer.js';
import { AppError } from '../../errors/AppError.js';

import type {
  ForgotPasswordInput,
  ResetPasswordInput,
} from './password-reset.types.js';

const TOKEN_EXPIRATION_MINUTES = 30;
const BCRYPT_ROUNDS = 12;

const hashToken = (token: string): string => {
  return createHash('sha256').update(token).digest('hex');
};

export const requestPasswordReset = async (
  input: ForgotPasswordInput
): Promise<void> => {
  const email = input.email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) return;

  const token = randomBytes(32).toString('hex');
  const tokenHash = hashToken(token);

  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + TOKEN_EXPIRATION_MINUTES * 60 * 1000
  );

  await prisma.$transaction(async (tx) => {
    await tx.passwordResetToken.updateMany({
      where: {
        userId: user.id,
        usedAt: null,
      },
      data: {
        usedAt: now,
      },
    });

    await tx.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });
  });

  const resetUrl = new URL('/reset-password', env.frontendUrl);
  resetUrl.searchParams.set('token', token);

  try {
    await sendPasswordResetEmail(user.email, resetUrl.toString());
  } catch (error) {
    await prisma.passwordResetToken.updateMany({
      where: {
        tokenHash,
        usedAt: null,
      },
      data: {
        usedAt: new Date(),
      },
    });

    throw error;
  }
};

export const resetPassword = async (
  input: ResetPasswordInput
): Promise<void> => {
  const tokenHash = hashToken(input.token);
  const now = new Date();

  await prisma.$transaction(async (tx) => {
    const resetToken = await tx.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (
      !resetToken ||
      resetToken.usedAt !== null ||
      resetToken.expiresAt <= now
    ) {
      throw new AppError(
        400,
        'INVALID_OR_EXPIRED_RESET_TOKEN',
        'El token es inválido o expiró'
      );
    }

    const result = await tx.passwordResetToken.updateMany({
      where: {
        id: resetToken.id,
        usedAt: null,
        expiresAt: { gt: now },
      },
      data: {
        usedAt: now,
      },
    });

    if (result.count !== 1) {
      throw new AppError(
        400,
        'INVALID_OR_EXPIRED_RESET_TOKEN',
        'El token es inválido o expiró'
      );
    }

    const passwordHash = await bcrypt.hash(input.newPassword, BCRYPT_ROUNDS);

    await tx.user.update({
      where: { id: resetToken.userId },
      data: {
        passwordHash,
        tokenVersion: { increment: 1 },
      },
    });
  });
};
