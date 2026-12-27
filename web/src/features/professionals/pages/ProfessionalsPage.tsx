import { AlertTriangle, Loader2, Plus, Stethoscope } from "lucide-react";
import type { Professional } from "@/types/api";
import { Button } from "@/components/ui";
import { PROFESSIONALS_PALETTE_VARS } from "../constants/professional.constants";
import { useProfessionalsPage } from "../hooks/useProfessionalsPage";
import { ProfessionalCard } from "../components/ProfessionalCard";
import { ProfessionalFormModal } from "../components/ProfessionalFormModal";
import { DeleteProfessionalDialog } from "../components/DeleteProfessionalDialog";
import { ProfessionalsToast } from "../components/ProfessionalsToast";

interface ProfessionalsHeaderProps {
  isEmpty: boolean;
  onAdd: () => void;
}

function ProfessionalsHeader({ isEmpty, onAdd }: ProfessionalsHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Tus profesionales
        </h1>
        {!isEmpty && (
          <p className="mt-1 text-sm text-muted-foreground">
            Tus veterinarios y clínicas, siempre a la mano.
          </p>
        )}
      </div>

      {!isEmpty && (
        <>
          <div className="hidden sm:block">
            <Button type="button" onClick={onAdd}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Agregar profesional
            </Button>
          </div>
          <button
            type="button"
            onClick={onAdd}
            aria-label="Agregar profesional"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:hidden"
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
          </button>
        </>
      )}
    </header>
  );
}

function ProfessionalsEmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div
      data-testid="professionals-empty-state"
      className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center"
    >
      <div className="flex h-28 w-28 items-center justify-center rounded-full bg-brand-green-light sm:h-32 sm:w-32">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-card sm:h-24 sm:w-24">
          <Stethoscope
            className="h-9 w-9 text-brand-green-dark sm:h-10 sm:w-10"
            aria-hidden="true"
          />
        </div>
      </div>
      <h2 className="mt-6 text-lg font-semibold text-foreground">
        Aún no tienes profesionales
      </h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        Agrega a tu veterinario o clínica para tener su teléfono y dirección a
        la mano.
      </p>
      <Button type="button" onClick={onAdd} className="mt-6 w-full sm:w-auto">
        <Plus className="h-4 w-4" aria-hidden="true" />
        Agregar profesional
      </Button>
    </div>
  );
}

function ProfessionalsLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 py-16 text-sm text-muted-foreground"
    >
      <Loader2
        className="h-6 w-6 animate-spin text-brand-green-dark"
        aria-hidden="true"
      />
      Cargando profesionales…
    </div>
  );
}

function ProfessionalsError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-destructive/30 bg-brand-pending-soft px-6 py-12 text-center"
    >
      <AlertTriangle className="h-6 w-6 text-destructive" aria-hidden="true" />
      <p className="text-sm font-medium text-foreground">
        No se pudieron cargar los profesionales.
      </p>
      <Button type="button" variant="outline" onClick={onRetry}>
        Reintentar
      </Button>
    </div>
  );
}

interface ProfessionalsListProps {
  professionals: Professional[];
  onEdit: (professional: Professional) => void;
  onDelete: (professional: Professional) => void;
}

function ProfessionalsList({
  professionals,
  onEdit,
  onDelete,
}: ProfessionalsListProps) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {professionals.map((professional) => (
        <ProfessionalCard
          key={professional.id}
          professional={professional}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

export function ProfessionalsPage() {
  const {
    professionals,
    isLoading,
    isError,
    refetch,
    isFormOpen,
    selectedProfessional,
    professionalToDelete,
    serverError,
    successMessage,
    isSubmitting,
    isDeleting,
    openCreateModal,
    openEditModal,
    openDeleteDialog,
    closeFormModal,
    handleSubmit,
    handleDelete,
    closeDeleteDialog,
  } = useProfessionalsPage();

  const isEmpty = !isLoading && !isError && professionals.length === 0;

  return (
    <section
      data-testid="professionals-page"
      className="w-full pb-4"
      style={PROFESSIONALS_PALETTE_VARS}
    >
      <ProfessionalsHeader isEmpty={isEmpty} onAdd={openCreateModal} />

      <div className="mt-6">
        {isLoading ? (
          <ProfessionalsLoading />
        ) : isError ? (
          <ProfessionalsError onRetry={() => refetch()} />
        ) : isEmpty ? (
          <ProfessionalsEmptyState onAdd={openCreateModal} />
        ) : (
          <ProfessionalsList
            professionals={professionals}
            onEdit={openEditModal}
            onDelete={openDeleteDialog}
          />
        )}
      </div>

      {isFormOpen && (
        <ProfessionalFormModal
          onClose={closeFormModal}
          onSubmit={handleSubmit}
          professional={selectedProfessional}
          isSubmitting={isSubmitting}
          serverError={serverError}
        />
      )}

      <DeleteProfessionalDialog
        isOpen={professionalToDelete !== null}
        onClose={closeDeleteDialog}
        onConfirm={handleDelete}
        professional={professionalToDelete}
        isDeleting={isDeleting}
        serverError={serverError}
      />

      <ProfessionalsToast message={successMessage} />
    </section>
  );
}
