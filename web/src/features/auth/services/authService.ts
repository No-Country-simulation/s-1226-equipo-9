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

type ErrorMapper = (error: unknown) => Error;

async function requestWithMappedError<T>(
  request: () => Promise<T>,
  mapError: ErrorMapper,
): Promise<T> {
  try {
    return await request();
  } catch (error) {
    throw mapError(error);
  }
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    if (USE_MOCKS) return authMockService.login(payload);

    return requestWithMappedError(
      async () =>
        (await apiClient.post<AuthResponse>("/auth/login", payload)).data,
      mapLoginError,
    );
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    if (USE_MOCKS) return authMockService.register(payload);

    return requestWithMappedError(
      async () =>
        (await apiClient.post<AuthResponse>("/auth/register", payload)).data,
      mapRegisterError,
    );
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    if (USE_MOCKS) return authMockService.requestPasswordReset(email);

    return requestWithMappedError(
      async () =>
        (
          await apiClient.post<{ message: string }>("/auth/forgot-password", {
            email,
          })
        ).data,
      mapForgotPasswordError,
    );
  },

  async resetPassword(token: string, newPassword: string): Promise<void> {
    if (USE_MOCKS) return authMockService.resetPassword(token, newPassword);

    return requestWithMappedError(async () => {
      await apiClient.post("/auth/reset-password", { token, newPassword });
    }, mapResetPasswordError);
  },
};
