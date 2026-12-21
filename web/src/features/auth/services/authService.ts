import { apiClient } from "@/lib/api";
import type { AuthResponse } from "@/types/api";
import type { LoginPayload, RegisterPayload } from "../types/auth.types";
import {
  // mapForgotPasswordError, // TODO: Descomentar cuando backend despliegue /auth/forgot-password
  mapLoginError,
  mapRegisterError,
} from "./auth.errors";
import { authMockService } from "./auth.mock";

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === "true";

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    if (USE_MOCKS) return authMockService.login(payload);

    try {
      const { data } = await apiClient.post<AuthResponse>(
        "/auth/login",
        payload,
      );
      return data;
    } catch (error) {
      throw mapLoginError(error);
    }
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    if (USE_MOCKS) return authMockService.register(payload);

    try {
      const { data } = await apiClient.post<AuthResponse>(
        "/auth/register",
        payload,
      );
      return data;
    } catch (error) {
      throw mapRegisterError(error);
    }
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    // TODO: Usar endpoint real cuando backend despliegue POST /api/v1/auth/forgot-password
    return authMockService.requestPasswordReset(email);

    // if (USE_MOCKS) return authMockService.requestPasswordReset(email);
    // try {
    //   const { data } = await apiClient.post<{ message: string }>(
    //     "/auth/forgot-password",
    //     { email },
    //   );
    //   return data;
    // } catch (error) {
    //   throw mapForgotPasswordError(error);
    // }
  },
};
