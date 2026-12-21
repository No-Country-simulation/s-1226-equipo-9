import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToastStore } from '@/store/toastStore';
import { petService } from '../services/petService';
import type { CreatePetPayload, UpdatePetPayload } from '../types/pet.types';

export const PETS_QUERY_KEY = ['pets'] as const;

export function usePetsQuery() {
  return useQuery({
    queryKey: PETS_QUERY_KEY,
    queryFn: () => petService.getAll(),
  });
}

export function usePetDetailQuery(petId: string | undefined) {
  return useQuery({
    queryKey: [...PETS_QUERY_KEY, petId],
    queryFn: () => petService.getById(petId!),
    enabled: Boolean(petId),
  });
}

export function useCreatePetMutation() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: (payload: CreatePetPayload) => petService.create(payload),
    onSuccess: (createdPet) => {
      void queryClient.invalidateQueries({ queryKey: PETS_QUERY_KEY });
      showToast(`${createdPet.name} se ha agregado a tus mascotas`, 'success');
    },
    onError: (error: Error) => {
      showToast(error.message, 'error');
    },
  });
}

export function useUpdatePetMutation() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdatePetPayload }) =>
      petService.update(id, payload),
    onSuccess: (updatedPet) => {
      void queryClient.invalidateQueries({ queryKey: PETS_QUERY_KEY });
      showToast(`Datos de ${updatedPet.name} actualizados`, 'success');
    },
    onError: (error: Error) => {
      showToast(error.message, 'error');
    },
  });
}

export function useDeletePetMutation() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: (id: string) => petService.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PETS_QUERY_KEY });
      showToast('Mascota eliminada correctamente', 'success');
    },
    onError: (error: Error) => {
      showToast(error.message, 'error');
    },
  });
}
