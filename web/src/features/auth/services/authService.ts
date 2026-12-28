import { apiClient } from "@/lib/api";
import type { AuthResponse } from "@/types/api";
import type { LoginPayload, RegisterPayload } from "../types/auth.types";
import {
  mapForgotPasswordError,
  mapLoginError,
  mapRegisterError,
  mapResetPasswordError,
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
    if (USE_MOCKS) return authMockService.requestPasswordReset();

    try {
      const { data } = await apiClient.post<{ message: string }>(
        "/auth/forgot-password",
        { email },
      );
      return data;
    } catch (error) {
      throw mapForgotPasswordError(error);
    }
  },

  async resetPassword(token: string, newPassword: string): Promise<void> {
    if (USE_MOCKS) {
      throw new Error(
        "El restablecimiento no está disponible en modo simulado.",
      );
    }

    try {
      await apiClient.post("/auth/reset-password", { token, newPassword });
    } catch (error) {
      throw mapResetPasswordError(error);
    }
  },
};
