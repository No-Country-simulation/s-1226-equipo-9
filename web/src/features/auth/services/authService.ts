import { isAxiosError } from 'axios';
import { apiClient } from '@/lib/api';
import type { AuthResponse } from '@/types/api';

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    if (USE_MOCKS) {
      await delay(700);
      if (payload.email === 'error@test.com') {
        throw new Error('Correo o contraseña incorrectos');
      }
      return {
        user: {
          id: 'mock-user-01',
          name: payload.email.split('@')[0],
          email: payload.email,
        },
        token: 'mock-jwt-token-pet-health-tracker',
      };
    }
try {
      const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
      return data;
    } catch (error) {
      if (isAxiosError(error) && (error.response?.status === 401 || error.response?.status === 400)) {
        throw new Error('Correo o contraseña incorrectos');
      }
      throw new Error('Error de conexión con el servidor. Intenta más tarde.');
    }
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    if (USE_MOCKS) {
      await delay(800);
      return {
        user: {
          id: 'mock-user-01',
          name: payload.name,
          email: payload.email,
        },
        token: 'mock-jwt-token-pet-health-tracker',
      };
    }

    try {
      const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
      return data;
    } catch (error) {
      if (isAxiosError<{ message?: unknown }>(error)) {
        const message = error.response?.data?.message;
        if (typeof message === 'string' && message.trim()) {
          throw new Error(message);
        }
        if (error.response?.status === 409) {
          throw new Error('Este correo ya está registrado');
        }
      }
      throw new Error('No se pudo completar el registro. Intenta más tarde.');
    }
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    if (USE_MOCKS) {
      await delay(700);
      return {
        message: `Si el correo ${email} está registrado, recibirás un enlace para restablecer tu contraseña.`,
      };
    }

    
    const { data } = await apiClient.post<{ message: string }>('/auth/forgot-password', { email });
    return data;
  },
};
