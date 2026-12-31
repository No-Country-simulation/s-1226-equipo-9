import { AlertTriangle, Plus, UtensilsCrossed } from 'lucide-react';
import { Button, EmptyState } from '@/components/ui';
import { Skeleton } from '@/components/ui/Skeleton';
import { useNutritionSection } from '../hooks/useNutritionSection';
import { DeleteNutritionPlanDialog } from './DeleteNutritionPlanDialog';
import { NutritionPlanCard } from './NutritionPlanCard';
import { NutritionPlanFormModal } from './NutritionPlanFormModal';

interface NutritionSectionProps {
  petId: string;
  petName: string;
}

interface NutritionContentProps {
  section: ReturnType<typeof useNutritionSection>;
  petName: string;
}

function NutritionLoading() {
  return (
    <div
      role="status"
      aria-label="Cargando planes nutricionales"
      className="grid gap-3 md:grid-cols-2"
    >
      <Skeleton className="h-44 w-full rounded-2xl" />
      <Skeleton className="h-44 w-full rounded-2xl" />
    </div>
  );
}

function NutritionContent({ section, petName }: NutritionContentProps) {
  const { plans, isPending, error, openForm } = section;

  if (isPending) return <NutritionLoading />;
  if (!plans) {
    return (
      <div role="alert">
        <EmptyState
          icon={<AlertTriangle className="size-6 text-destructive" />}
          title="No se pudieron cargar los planes"
          description={error?.message ?? 'Intenta nuevamente.'}
          action={
            <Button variant="outline" onClick={() => void section.refetch()}>
              Reintentar
            </Button>
          }
        />
      </div>
    );
  }

  const addButton = (
    <Button onClick={() => openForm(null)} data-testid="add-nutrition-plan">
      <Plus className="size-4" aria-hidden="true" />
      Nuevo plan nutricional
    </Button>
  );

  if (plans.length === 0) {
    return (
      <EmptyState
        icon={<UtensilsCrossed className="size-6" />}
        title="Aún no hay planes nutricionales"
        description={`Registra qué come ${petName} y a qué horas.`}
        action={addButton}
      />
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-bold">Planes nutricionales</h2>
        {addButton}
      </div>
      <ul className="grid gap-3 md:grid-cols-2">
        {plans.map((plan) => (
          <NutritionPlanCard
            key={plan.id}
            plan={plan}
            onEdit={openForm}
            onDelete={section.openDeleteDialog}
          />
        ))}
      </ul>
    </>
  );
}

export function NutritionSection({ petId, petName }: NutritionSectionProps) {
  const section = useNutritionSection(petId);

  return (
    <section
      aria-label={`Nutrición de ${petName}`}
      data-testid="nutrition-section"
      className="flex flex-col gap-4"
    >
      <NutritionContent section={section} petName={petName} />

      {section.isFormOpen && (
        <NutritionPlanFormModal
          petName={petName}
          plan={section.planToEdit}
          onClose={section.closeForm}
          onSubmit={section.handleSubmit}
        />
      )}

      {section.planToDelete && (
        <DeleteNutritionPlanDialog
          plan={section.planToDelete}
          isDeleting={section.isDeleting}
          error={section.deleteError}
          onClose={section.closeDeleteDialog}
          onConfirm={section.handleDelete}
        />
      )}
    </section>
  );
}
