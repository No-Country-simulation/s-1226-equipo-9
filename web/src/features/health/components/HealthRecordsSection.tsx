import { AlertTriangle, HeartPulse, Plus } from 'lucide-react';
import { Button, EmptyState } from '@/components/ui';
import { Skeleton } from '@/components/ui/Skeleton';
import { useHealthRecordsSection } from '../hooks/useHealthRecordsSection';
import { DeleteHealthRecordDialog } from './DeleteHealthRecordDialog';
import { HealthRecordCard } from './HealthRecordCard';
import { HealthRecordFilters } from './HealthRecordFilters';
import { HealthRecordFormModal } from './HealthRecordFormModal';

interface HealthRecordsSectionProps {
  petId: string;
  petName: string;
}

interface HealthRecordsContentProps {
  section: ReturnType<typeof useHealthRecordsSection>;
  petName: string;
}

function HealthRecordsLoading() {
  return (
    <div
      role="status"
      aria-label="Cargando historial de salud"
      className="flex flex-col gap-3"
    >
      <Skeleton className="h-36 w-full rounded-2xl" />
      <Skeleton className="h-36 w-full rounded-2xl" />
    </div>
  );
}

function HealthRecordsError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert">
      <EmptyState
        icon={<AlertTriangle className="size-6 text-destructive" />}
        title="No se pudo cargar el historial"
        description="Revisa tu conexión e intenta nuevamente."
        action={
          <Button variant="outline" onClick={onRetry}>
            Reintentar
          </Button>
        }
      />
    </div>
  );
}

function HealthRecordsContent({ section, petName }: HealthRecordsContentProps) {
  const { records, isPending, filter, openForm } = section;

  if (isPending) return <HealthRecordsLoading />;
  if (!records) {
    return <HealthRecordsError onRetry={() => void section.refetch()} />;
  }

  const addButton = (
    <Button onClick={() => openForm(null)} data-testid="add-health-record">
      <Plus className="size-4" aria-hidden="true" />
      Nuevo registro médico
    </Button>
  );

  if (records.length === 0 && !filter) {
    return (
      <EmptyState
        icon={<HeartPulse className="size-6" />}
        title="Aún no hay registros médicos"
        description={`Agrega las vacunas, desparasitaciones y visitas veterinarias de ${petName}.`}
        action={addButton}
      />
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <HealthRecordFilters value={filter} onChange={section.setFilter} />
        <div className="flex shrink-0 flex-col">{addButton}</div>
      </div>

      {records.length === 0 ? (
        <EmptyState
          title="Sin resultados"
          description="No hay registros de este tipo en el historial."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {records.map((record) => (
            <HealthRecordCard
              key={record.id}
              record={record}
              onEdit={openForm}
              onDelete={section.openDeleteDialog}
              onOpenAttachment={section.openAttachment}
            />
          ))}
        </ul>
      )}
    </>
  );
}

export function HealthRecordsSection({
  petId,
  petName,
}: HealthRecordsSectionProps) {
  const section = useHealthRecordsSection(petId);

  return (
    <section
      aria-label={`Historial de salud de ${petName}`}
      data-testid="health-records-section"
      className="flex flex-col gap-4"
    >
      <HealthRecordsContent section={section} petName={petName} />

      {section.isFormOpen && (
        <HealthRecordFormModal
          petName={petName}
          record={section.recordToEdit}
          onClose={section.closeForm}
          onSubmit={section.handleSubmit}
        />
      )}

      {section.recordToDelete && (
        <DeleteHealthRecordDialog
          record={section.recordToDelete}
          isDeleting={section.isDeleting}
          error={section.deleteError}
          onClose={section.closeDeleteDialog}
          onConfirm={section.handleDelete}
        />
      )}
    </section>
  );
}
