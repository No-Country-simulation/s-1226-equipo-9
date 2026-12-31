import { useState } from 'react';
import { useToastStore } from '@/store/toastStore';
import type { NutritionPlan } from '@/types/api';
import type { NutritionPlanPayload } from '../types/nutrition.types';
import {
  useCreateNutritionPlan,
  useDeleteNutritionPlan,
  useNutritionPlans,
  useUpdateNutritionPlan,
} from './useNutritionPlans';

export function useNutritionSection(petId: string) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [planToEdit, setPlanToEdit] = useState<NutritionPlan | null>(null);
  const [planToDelete, setPlanToDelete] = useState<NutritionPlan | null>(null);

  const { data: plans, isPending, error, refetch } = useNutritionPlans(petId);
  const createPlan = useCreateNutritionPlan(petId);
  const updatePlan = useUpdateNutritionPlan(petId);
  const deletePlan = useDeleteNutritionPlan(petId);
  const showToast = useToastStore((state) => state.showToast);

  const openForm = (plan: NutritionPlan | null) => {
    setPlanToEdit(plan);
    setIsFormOpen(true);
  };

  const handleSubmit = async (payload: NutritionPlanPayload) => {
    if (planToEdit) {
      await updatePlan.mutateAsync({ planId: planToEdit.id, payload });
      showToast('Plan nutricional actualizado');
    } else {
      await createPlan.mutateAsync(payload);
      showToast('Plan nutricional guardado');
    }
    setIsFormOpen(false);
  };

  const openDeleteDialog = (plan: NutritionPlan) => {
    deletePlan.reset();
    setPlanToDelete(plan);
  };

  const handleDelete = () => {
    if (!planToDelete) return;

    // Si falla, el diálogo queda abierto y muestra deleteError.
    deletePlan.mutate(planToDelete.id, {
      onSuccess: () => {
        setPlanToDelete(null);
        showToast('Plan nutricional eliminado');
      },
    });
  };

  return {
    plans,
    isPending,
    error,
    refetch,
    isFormOpen,
    planToEdit,
    planToDelete,
    isDeleting: deletePlan.isPending,
    deleteError: deletePlan.error?.message,
    openForm,
    closeForm: () => setIsFormOpen(false),
    openDeleteDialog,
    closeDeleteDialog: () => setPlanToDelete(null),
    handleSubmit,
    handleDelete,
  };
}
