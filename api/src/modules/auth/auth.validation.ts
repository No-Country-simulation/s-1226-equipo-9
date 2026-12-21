import { z } from 'zod';

const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/;

const emailSchema = z
  .string({ error: 'El correo electrónico es obligatorio' })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: 'El correo electrónico no es válido' }))
  .pipe(
    z
      .string()
      .max(254, 'El correo electrónico debe tener como máximo 254 caracteres')
  );

const registerPasswordSchema = z
  .string({ error: 'La contraseña es obligatoria' })
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .max(50, 'La contraseña debe tener como máximo 50 caracteres')
  .regex(
    PASSWORD_PATTERN,
    'La contraseña debe incluir al menos una mayúscula, una minúscula y un número'
  );

export const registerSchema = z.object({
  name: z
    .string({ error: 'El nombre es obligatorio' })
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre debe tener como máximo 100 caracteres'),
  email: emailSchema,
  password: registerPasswordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ error: 'La contraseña es obligatoria' })
    .min(1, 'La contraseña es obligatoria')
    .max(50, 'La contraseña debe tener como máximo 50 caracteres'),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Email inválido')
    .max(254),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'El token es obligatorio'),

  newPassword: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .max(50, 'La contraseña no puede superar los 50 caracteres')
    .regex(/[a-z]/, 'Debe contener una minúscula')
    .regex(/[A-Z]/, 'Debe contener una mayúscula')
    .regex(/[0-9]/, 'Debe contener un número'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordBody = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordBody = z.infer<typeof resetPasswordSchema>;