import type { AuthResponse } from '@/types/api';
import type { LoginPayload, RegisterPayload } from '../types/auth.types';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const INVALID_RESET_TOKENS = new Set(["", "expired", "invalid"]);

let lastResetEmail: string | null = null;
const mockUpdatedPasswords = new Map<string, string>();
const usedTokens = new Set<string>();

const buildMockSession = (name: string, email: string): AuthResponse => ({
  user: {
    id: "mock-user-01",
    name,
    email,
  },
  token: "mock-jwt-token-pet-health-tracker",
});

function hasPasswordMismatch(payload: LoginPayload): boolean {
  const email = payload.email.trim().toLowerCase();
  const updatedPassword = mockUpdatedPasswords.get(email);
  return updatedPassword !== undefined && payload.password !== updatedPassword;
}

function isInvalidCredentials(payload: LoginPayload): boolean {
  return payload.email === "error@test.com" || hasPasswordMismatch(payload);
}

function isInvalidResetToken(token: string): boolean {
  return INVALID_RESET_TOKENS.has(token) || usedTokens.has(token);
}

export const authMockService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    await delay(700);

    // Caso de uso: Credenciales inválidas (401)
    if (isInvalidCredentials(payload)) {
      throw new Error("Correo o contraseña incorrectos");
    }

    // Caso de uso: Login exitoso (200)
    const fallbackName = payload.email.split("@")[0];
    return buildMockSession(fallbackName, payload.email);
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    await delay(800);

    // Caso de uso: Correo ya registrado (409)
    if (payload.email === "duplicate@test.com") {
      throw new Error("Este correo ya está registrado");
    }

    // Caso de uso: Registro exitoso (201)
    return buildMockSession(payload.name, payload.email);
  },

  async requestPasswordReset(email?: string): Promise<{ message: string }> {
    await delay(700);
    lastResetEmail = email?.trim().toLowerCase() ?? null;

    return {
      message:
        "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.",
    };
  },

  async resetPassword(token: string, newPassword: string): Promise<void> {
    await delay(700);

    if (isInvalidResetToken(token)) {
      throw new Error("El enlace de recuperación es inválido o ha expirado.");
    }

    usedTokens.add(token);
    if (lastResetEmail) {
      mockUpdatedPasswords.set(lastResetEmail, newPassword);
    }
  },
};
