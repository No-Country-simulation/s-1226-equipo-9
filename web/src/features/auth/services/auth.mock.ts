import type { AuthResponse } from '@/types/api';
import type { LoginPayload, RegisterPayload } from '../types/auth.types';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const buildMockSession = (name: string, email: string): AuthResponse => ({
  user: {
    id: 'mock-user-01',
    name,
    email,
  },
  token: 'mock-jwt-token-pet-health-tracker',
});

export const authMockService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    await delay(700);

    // Caso de uso: Credenciales inválidas (401)
    if (payload.email === 'error@test.com') {
      throw new Error('Correo o contraseña incorrectos');
    }

    // Caso de uso: Login exitoso (200)
    const fallbackName = payload.email.split('@')[0];
    return buildMockSession(fallbackName, payload.email);
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    await delay(800);

    // Caso de uso: Correo ya registrado (409)
    if (payload.email === 'duplicate@test.com') {
      throw new Error('Este correo ya está registrado');
    }

    // Caso de uso: Registro exitoso (201)
    return buildMockSession(payload.name, payload.email);
  },

  async requestPasswordReset(): Promise<{ message: string }> {
    await delay(700);

    return {
      message: 'Solicitud simulada: no se enviará ningún correo en modo de prueba.',
    };
  },
};
