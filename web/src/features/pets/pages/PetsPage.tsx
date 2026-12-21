import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Pet } from '@/types/api';
import { ROUTES } from '@/router/paths';
import { usePetStore } from '@/store/petStore';
import type { CreatePetPayload } from '../types/pet.types';
import { PetCard } from '../components/PetCard';
import { PetFormModal } from '../components/PetFormModal';
import { PetsEmptyState } from '../components/PetsEmptyState';
import { PetsGridSkeleton } from '../components/PetsGridSkeleton';

export function PetsPage() {
  const navigate = useNavigate();
  const { pets, isLoading, error, fetchPets, addPet, updatePet } = usePetStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [petToEdit, setPetToEdit] = useState<Pet | null>(null);

  useEffect(() => {
    fetchPets();
  }, [fetchPets]);

  const handleOpenCreate = () => {
    setPetToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (pet: Pet) => {
    setPetToEdit(pet);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setPetToEdit(null);
  };

  const handleSavePet = async (payload: CreatePetPayload, petId?: string) => {
    if (petId) {
      await updatePet(petId, payload);
    } else {
      await addPet(payload);
    }
  };

  const handleSelectPet = (petId: string) => {
    navigate(ROUTES.petDetail.replace(':id', petId));
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mis Mascotas</h1>
          <p className="text-sm text-muted-foreground">
            Administra los perfiles, vacunas y planes de alimentación de tus compañeros.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          data-testid="add-pet-button"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Agregar Mascota</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      {isLoading ? (
        <PetsGridSkeleton />
      ) : pets.length === 0 ? (
        <PetsEmptyState onAddPet={handleOpenCreate} />
      ) : (
        <div
          data-testid="pets-grid"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {pets.map((pet) => (
            <PetCard
              key={pet.id}
              pet={pet}
              weeklyAlertsCount={pet.id === 'pet-01' ? 1 : 0}
              onSelect={handleSelectPet}
              onEdit={handleOpenEdit}
            />
          ))}
        </div>
      )}

      <PetFormModal
        key={isModalOpen ? (petToEdit?.id ?? 'create') : 'closed'}
        isOpen={isModalOpen}
        petToEdit={petToEdit}
        onClose={handleCloseModal}
        onSubmit={handleSavePet}
      />
    </div>
  );
}
