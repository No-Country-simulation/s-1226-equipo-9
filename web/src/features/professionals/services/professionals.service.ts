import { isAxiosError } from "axios";
import { apiClient } from "@/lib/api";
import type {
  Professional,
  ProfessionalPayload,
} from "@/types/api";
import { professionalsMockService } from "./professionals.mock";

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === "true";

interface BackendErrorPayload {
  error?: {
    message?: string;
  };
}

const mapError = (error: unknown, fallback: string): Error => {
  // AxiosError también es instancia de Error: hay que evaluarlo primero para
  // mostrar el mensaje del backend y no el genérico de Axios.
  if (isAxiosError<BackendErrorPayload>(error)) {
    return new Error(error.response?.data?.error?.message || fallback);
  }

  return error instanceof Error ? error : new Error(fallback);
};

export const professionalsService = {
  async getAll(): Promise<Professional[]> {
    if (USE_MOCKS) return professionalsMockService.getAll();

    try {
      const { data } = await apiClient.get<Professional[]>("/professionals");
      return data;
    } catch (error) {
      throw mapError(error, "No se pudieron cargar los profesionales.");
    }
  },

  async create(payload: ProfessionalPayload): Promise<Professional> {
    if (USE_MOCKS) return professionalsMockService.create(payload);

    try {
      const { data } = await apiClient.post<Professional>(
        "/professionals",
        payload
      );
      return data;
    } catch (error) {
      throw mapError(error, "No se pudo crear el profesional.");
    }
  },

  async update(
    id: string,
    payload: ProfessionalPayload
  ): Promise<Professional> {
    if (USE_MOCKS) return professionalsMockService.update(id, payload);

    try {
      const { data } = await apiClient.put<Professional>(
        `/professionals/${id}`,
        payload
      );
      return data;
    } catch (error) {
      throw mapError(error, "No se pudo actualizar el profesional.");
    }
  },

  async delete(id: string): Promise<void> {
    if (USE_MOCKS) return professionalsMockService.delete(id);

    try {
      await apiClient.delete(`/professionals/${id}`);
    } catch (error) {
      throw mapError(error, "No se pudo eliminar el profesional.");
    }
  },
};
