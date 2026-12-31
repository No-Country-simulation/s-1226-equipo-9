import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { nutritionService } from '../services/nutritionService';
import type { NutritionPlanPayload } from '../types/nutrition.types';

const nutritionPlansKey = (petId: string) =>
  ['nutrition-plans', petId] as const;

/**
 * Las comidas también aparecen en el calendario. Devuelve la recarga de los
 * planes para que la mutación siga pendiente hasta mostrar los datos nuevos.
 */
const invalidateNutritionPlans = (queryClient: QueryClient, petId: string) => {
  void queryClient.invalidateQueries({ queryKey: ['care-events'] });
  return queryClient.invalidateQueries({ queryKey: nutritionPlansKey(petId) });
};

export function useNutritionPlans(petId: string) {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    // Los planes son privados: cada usuario tiene su propia entrada en caché.
    queryKey: [...nutritionPlansKey(petId), userId],
    queryFn: () => nutritionService.getAll(petId),
  });
}

export function useCreateNutritionPlan(petId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: NutritionPlanPayload) =>
      nutritionService.create(petId, payload),
    onSuccess: () => invalidateNutritionPlans(queryClient, petId),
  });
}

export function useUpdateNutritionPlan(petId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      planId,
      payload,
    }: {
      planId: string;
      payload: Partial<NutritionPlanPayload>;
    }) => nutritionService.update(petId, planId, payload),
    onSuccess: () => invalidateNutritionPlans(queryClient, petId),
  });
}

export function useDeleteNutritionPlan(petId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (planId: string) => nutritionService.remove(petId, planId),
    onSuccess: () => invalidateNutritionPlans(queryClient, petId),
  });
}
