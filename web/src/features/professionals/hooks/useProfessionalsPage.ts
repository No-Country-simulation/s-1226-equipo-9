import { useState } from "react";
import type { Professional, ProfessionalPayload } from "@/types/api";
import { useSuccessMessage } from "./useSuccessMessage";
import {
  useCreateProfessional,
  useDeleteProfessional,
  useProfessionals,
  useUpdateProfessional,
} from "./useProfessionals";

export function useProfessionalsPage() {
  const { data: professionals = [], isLoading, isError, refetch } =
    useProfessionals();

  const createProfessional = useCreateProfessional();
  const updateProfessional = useUpdateProfessional();
  const deleteProfessional = useDeleteProfessional();

  const successMessage = useSuccessMessage();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedProfessional, setSelectedProfessional] =
    useState<Professional | null>(null);
  const [professionalToDelete, setProfessionalToDelete] =
    useState<Professional | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const openCreateModal = () => {
    setServerError(null);
    setSelectedProfessional(null);
    setIsFormOpen(true);
  };

  const openEditModal = (professional: Professional) => {
    setServerError(null);
    setSelectedProfessional(professional);
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setServerError(null);
  };

  const handleSubmit = async (payload: ProfessionalPayload) => {
    setServerError(null);

    try {
      if (selectedProfessional) {
        await updateProfessional.mutateAsync({
          id: selectedProfessional.id,
          payload,
        });
        successMessage.show("Profesional guardado");
      } else {
        await createProfessional.mutateAsync(payload);
        successMessage.show("Profesional guardado");
      }
      closeFormModal();
    } catch (err: unknown) {
      const fallback = "Ocurrió un error. Intenta nuevamente.";
      setServerError(err instanceof Error ? err.message : fallback);
    }
  };

  const handleDelete = async () => {
    if (!professionalToDelete) return;

    setServerError(null);

    try {
      await deleteProfessional.mutateAsync(professionalToDelete.id);
      successMessage.show("Profesional eliminado");
      setProfessionalToDelete(null);
    } catch (err: unknown) {
      const fallback = "No se pudo eliminar el profesional.";
      setServerError(err instanceof Error ? err.message : fallback);
    }
  };

  const openDeleteDialog = (professional: Professional) => {
    setServerError(null);
    setProfessionalToDelete(professional);
  };

  const closeDeleteDialog = () => {
    setProfessionalToDelete(null);
    setServerError(null);
  };

  return {
    professionals,
    isLoading,
    isError,
    refetch,
    isFormOpen,
    selectedProfessional,
    professionalToDelete,
    serverError,
    successMessage: successMessage.message,
    isSubmitting:
      createProfessional.isPending || updateProfessional.isPending,
    isDeleting: deleteProfessional.isPending,
    openCreateModal,
    openEditModal,
    openDeleteDialog,
    closeFormModal,
    handleSubmit,
    handleDelete,
    closeDeleteDialog,
  };
}
