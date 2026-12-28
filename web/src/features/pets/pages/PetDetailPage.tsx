import { PawPrint } from 'lucide-react';
import { usePetDetail } from '../hooks/usePetDetail';
import { PetDetailHeader } from '../components/PetDetailHeader';
import { PetDetailTabs } from '../components/PetDetailTabs';
import { PetFormModal } from '../components/PetFormModal';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';

export function PetDetailPage() {
  const {
    pet,
    isLoading,
    isEditOpen,
    setIsEditOpen,
    isDeleting,
    handleUpdate,
    handleDelete,
    goBack,
  } = usePetDetail();

  if (isLoading && !pet) {
    return (
      <div className="flex flex-col gap-6" data-testid="pet-detail-loading">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-11 w-full rounded-xl" />
      </div>
    );
  }

  if (!pet) {
    return (
      <div data-testid="pet-detail-not-found">
        <EmptyState
          icon={<PawPrint className="size-8" />}
          title="Mascota no encontrada"
          description="El perfil que buscas no existe o fue eliminado."
          action={<Button onClick={goBack}>Volver a mis mascotas</Button>}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6" data-testid="pet-detail-page">
      <PetDetailHeader
        pet={pet}
        isDeleting={isDeleting}
        onBack={goBack}
        onEdit={() => setIsEditOpen(true)}
        onDelete={handleDelete}
      />

      <PetDetailTabs petId={pet.id} petName={pet.name} />

      <PetFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        petToEdit={pet}
        onSubmit={handleUpdate}
      />
    </div>
  );
}
