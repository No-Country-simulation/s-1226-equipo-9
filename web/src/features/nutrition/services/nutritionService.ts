import { mapAppointmentError as mapApiError } from '@/features/appointments/services/appointment.errors';
import { apiClient } from '@/lib/api';
import type { NutritionPlan } from '@/types/api';
import type { NutritionPlanPayload } from '../types/nutrition.types';
import { nutritionMockService } from './nutrition.mock';

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

const plansUrl = (petId: string) => `/pets/${petId}/nutrition`;

export const nutritionService = {
  async getAll(petId: string): Promise<NutritionPlan[]> {
    if (USE_MOCKS) return nutritionMockService.getAll(petId);

    try {
      const { data } = await apiClient.get<NutritionPlan[]>(plansUrl(petId));
      return data;
    } catch (error) {
      throw mapApiError(error, 'Intenta nuevamente en unos minutos.');
    }
  },

  async create(
    petId: string,
    payload: NutritionPlanPayload,
  ): Promise<NutritionPlan> {
    if (USE_MOCKS) return nutritionMockService.create(petId, payload);

    try {
      const { data } = await apiClient.post<NutritionPlan>(
        plansUrl(petId),
        payload,
      );
      return data;
    } catch (error) {
      throw mapApiError(error, 'No se pudo guardar el plan nutricional');
    }
  },

  async update(
    petId: string,
    planId: string,
    payload: Partial<NutritionPlanPayload>,
  ): Promise<NutritionPlan> {
    if (USE_MOCKS) return nutritionMockService.update(petId, planId, payload);

    try {
      const { data } = await apiClient.put<NutritionPlan>(
        `${plansUrl(petId)}/${planId}`,
        payload,
      );
      return data;
    } catch (error) {
      throw mapApiError(error, 'No se pudo actualizar el plan nutricional');
    }
  },

  async remove(petId: string, planId: string): Promise<void> {
    if (USE_MOCKS) return nutritionMockService.remove(petId, planId);

    try {
      await apiClient.delete(`${plansUrl(petId)}/${planId}`);
    } catch (error) {
      throw mapApiError(error, 'No se pudo eliminar el plan nutricional');
    }
  },
};
