import { apiClient } from '@/lib/api';
import type { HealthRecord } from '@/types/api';
import type {
  CreateHealthRecordPayload,
  UpdateHealthRecordPayload,
} from '../types/healthRecord.types';
import { mapHealthRecordError } from './healthRecord.errors';
import { healthRecordMockService } from './healthRecord.mock';

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

const recordsUrl = (petId: string) => `/pets/${petId}/health-records`;

// Sin esto, el Content-Type JSON de apiClient convierte el FormData a JSON y se
// pierde el archivo.
const MULTIPART_CONFIG = { headers: { 'Content-Type': 'multipart/form-data' } };

function toFormData(payload: Partial<CreateHealthRecordPayload>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(payload)) {
    // El backend rechaza strings vacíos: los opcionales sin valor se omiten.
    if (value) formData.append(key, value);
  }
  return formData;
}

export const healthRecordService = {
  async getAll(petId: string): Promise<HealthRecord[]> {
    if (USE_MOCKS) return healthRecordMockService.getAll(petId);

    try {
      const { data } = await apiClient.get<HealthRecord[]>(recordsUrl(petId));
      return data;
    } catch (error) {
      throw mapHealthRecordError(
        error,
        'No se pudo cargar el historial de salud',
      );
    }
  },

  async create(
    petId: string,
    payload: CreateHealthRecordPayload,
  ): Promise<HealthRecord> {
    if (USE_MOCKS) return healthRecordMockService.create(petId, payload);

    try {
      const { data } = await apiClient.post<HealthRecord>(
        recordsUrl(petId),
        toFormData(payload),
        MULTIPART_CONFIG,
      );
      return data;
    } catch (error) {
      throw mapHealthRecordError(error, 'No se pudo guardar el registro médico');
    }
  },

  async update(
    petId: string,
    recordId: string,
    payload: UpdateHealthRecordPayload,
  ): Promise<HealthRecord> {
    if (USE_MOCKS) {
      return healthRecordMockService.update(petId, recordId, payload);
    }

    const { attachment, removeAttachment, ...fields } = payload;
    const url = `${recordsUrl(petId)}/${recordId}`;

    try {
      // Los campos van en JSON porque multipart no permite enviar null, que es
      // como se vacía un opcional. El archivo nuevo va en una segunda petición.
      const { data } = await apiClient.put<HealthRecord>(url, {
        ...fields,
        ...(removeAttachment && !attachment ? { attachmentUrl: null } : {}),
      });
      if (!attachment) return data;

      const response = await apiClient.put<HealthRecord>(
        url,
        toFormData({ attachment }),
        MULTIPART_CONFIG,
      );
      return response.data;
    } catch (error) {
      throw mapHealthRecordError(
        error,
        'No se pudo actualizar el registro médico',
      );
    }
  },

  async remove(petId: string, recordId: string): Promise<void> {
    if (USE_MOCKS) return healthRecordMockService.remove(petId, recordId);

    try {
      await apiClient.delete(`${recordsUrl(petId)}/${recordId}`);
    } catch (error) {
      throw mapHealthRecordError(
        error,
        'No se pudo eliminar el registro médico',
      );
    }
  },

  /** Devuelve una URL firmada que vence a los 5 minutos: no debe guardarse. */
  async getAttachmentUrl(petId: string, recordId: string): Promise<string> {
    if (USE_MOCKS) {
      return healthRecordMockService.getAttachmentUrl(petId, recordId);
    }

    try {
      const { data } = await apiClient.get<{ url: string }>(
        `${recordsUrl(petId)}/${recordId}/attachment`,
      );
      return data.url;
    } catch (error) {
      throw mapHealthRecordError(error, 'No se pudo abrir el archivo adjunto');
    }
  },
};
