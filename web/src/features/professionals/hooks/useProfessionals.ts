import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ProfessionalPayload } from "@/types/api";
import { professionalsService } from "../services/professionals.service";

const PROFESSIONALS_QUERY_KEY = ["professionals"] as const;

export function useProfessionals() {
  return useQuery({
    queryKey: PROFESSIONALS_QUERY_KEY,
    queryFn: () => professionalsService.getAll(),
  });
}

export function useCreateProfessional() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProfessionalPayload) =>
      professionalsService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFESSIONALS_QUERY_KEY });
    },
  });
}

export function useUpdateProfessional() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ProfessionalPayload;
    }) => professionalsService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFESSIONALS_QUERY_KEY });
    },
  });
}

export function useDeleteProfessional() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => professionalsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFESSIONALS_QUERY_KEY });
    },
  });
}
