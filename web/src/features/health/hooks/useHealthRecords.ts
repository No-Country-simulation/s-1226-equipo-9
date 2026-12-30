import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import type { HealthRecordType } from '@/types/api';
import { healthRecordService } from '../services/healthRecordService';
import type {
  CreateHealthRecordPayload,
  UpdateHealthRecordPayload,
} from '../types/healthRecord.types';

const healthRecordsKey = (petId: string) => ['health-records', petId] as const;

/** Las próximas dosis también aparecen en el calendario y los recordatorios. */
const invalidateHealthRecords = (queryClient: QueryClient, petId: string) => {
  queryClient.invalidateQueries({ queryKey: healthRecordsKey(petId) });
  queryClient.invalidateQueries({ queryKey: ['care-events'] });
};

export function useHealthRecords(petId: string, type?: HealthRecordType) {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    // El historial es privado: cada usuario tiene su propia entrada en caché.
    queryKey: [...healthRecordsKey(petId), userId],
    queryFn: () => healthRecordService.getAll(petId),
    // Se filtra sobre la caché para no repetir la petición al cambiar de tipo.
    select: (records) =>
      type ? records.filter((record) => record.type === type) : records,
  });
}

export function useCreateHealthRecord(petId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateHealthRecordPayload) =>
      healthRecordService.create(petId, payload),
    onSuccess: () => {
      invalidateHealthRecords(queryClient, petId);
    },
  });
}

export function useUpdateHealthRecord(petId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      recordId,
      payload,
    }: {
      recordId: string;
      payload: UpdateHealthRecordPayload;
    }) => healthRecordService.update(petId, recordId, payload),
    // onSettled: si falla la subida del archivo, los campos ya se guardaron.
    onSettled: () => {
      invalidateHealthRecords(queryClient, petId);
    },
  });
}

export function useDeleteHealthRecord(petId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (recordId: string) =>
      healthRecordService.remove(petId, recordId),
    onSuccess: () => {
      invalidateHealthRecords(queryClient, petId);
    },
  });
}

export function useHealthRecordAttachment(petId: string) {
  return useMutation({
    mutationFn: (recordId: string) =>
      healthRecordService.getAttachmentUrl(petId, recordId),
  });
}
