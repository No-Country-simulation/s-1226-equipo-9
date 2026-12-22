import { useState } from "react";
import { AlertTriangle, Loader2, Plus, Stethoscope } from "lucide-react";
import type { Professional, ProfessionalPayload } from "@/types/api";
import { Button, EmptyState } from "@/components/ui";
import { useToastStore } from "@/store/toastStore";
import {
  useCreateProfessional,
  useDeleteProfessional,
  useProfessionals,
  useUpdateProfessional,
} from "../hooks/useProfessionals";
import { ProfessionalCard } from "../components/ProfessionalCard";
import { ProfessionalFormModal } from "../components/ProfessionalFormModal";
import { DeleteProfessionalDialog } from "../components/DeleteProfessionalDialog";

export function ProfessionalsPage() {
  const { data: professionals = [], isLoading, isError, refetch } =
    useProfessionals();

  const createProfessional = useCreateProfessional();
  const updateProfessional = useUpdateProfessional();
  const deleteProfessional = useDeleteProfessional();

  const showToast = useToastStore((state) => state.showToast);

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
        showToast("Profesional actualizado con éxito");
      } else {
        await createProfessional.mutateAsync(payload);
        showToast("Profesional agregado con éxito");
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
      showToast("Profesional eliminado con éxito");
      setProfessionalToDelete(null);
    } catch (err: unknown) {
      const fallback = "No se pudo eliminar el profesional.";
      setServerError(err instanceof Error ? err.message : fallback);
    }
  };

  const closeDeleteDialog = () => {
    setProfessionalToDelete(null);
    setServerError(null);
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center justify-center gap-3 py-16 text-sm text-muted-foreground"
        >
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          Cargando profesionales…
        </div>
      );
    }

    if (isError) {
      return (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-12 text-center"
        >
          <AlertTriangle className="h-6 w-6 text-destructive" />
          <p className="text-sm font-medium text-foreground">
            No se pudieron cargar los profesionales.
          </p>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Reintentar
          </Button>
        </div>
      );
    }

    if (professionals.length === 0) {
      return (
        <EmptyState
          icon={<Stethoscope className="h-6 w-6" />}
          title="Todavía no tienes profesionales guardados"
          description="Guarda veterinarias, clínicas o profesionales de confianza para asignarlos a los turnos de tus mascotas."
          action={
            <Button type="button" onClick={openCreateModal}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Agregar mi primer profesional
            </Button>
          }
        />
      );
    }

    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {professionals.map((professional) => (
          <ProfessionalCard
            key={professional.id}
            professional={professional}
            onEdit={openEditModal}
            onDelete={setProfessionalToDelete}
          />
        ))}
      </div>
    );
  };

  return (
    <section
      data-testid="professionals-page"
      className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10"
    >
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Mis profesionales
          </h1>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Guarda las veterinarias, clínicas y profesionales que visitas para
            tener sus datos a mano en cada turno.
          </p>
        </div>

        <Button type="button" onClick={openCreateModal} className="shrink-0">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Agregar profesional
        </Button>
      </header>

      <div className="mt-6">{renderContent()}</div>

      {isFormOpen && (
        <ProfessionalFormModal
          onClose={closeFormModal}
          onSubmit={handleSubmit}
          professional={selectedProfessional}
          isSubmitting={
            createProfessional.isPending || updateProfessional.isPending
          }
          serverError={serverError}
        />
      )}

      <DeleteProfessionalDialog
        isOpen={professionalToDelete !== null}
        onClose={closeDeleteDialog}
        onConfirm={handleDelete}
        professional={professionalToDelete}
        isDeleting={deleteProfessional.isPending}
        serverError={serverError}
      />
    </section>
  );
}
