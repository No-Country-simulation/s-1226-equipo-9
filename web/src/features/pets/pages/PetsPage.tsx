import { useEffect, useState } from 'react';
import { PawPrint, Plus, Bone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Pet } from '@/types/api';
import { ROUTES } from '@/router/paths';
import { petMockService } from '../services/pet.mock';
import { PetCard } from '../components/PetCard';

export function PetsPage() {
  const navigate = useNavigate();
  const [pets, setPets] = useState<Pet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadPets = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await petMockService.getAll();
        if (isMounted) {
          setPets(data);
        }
      } catch {
        if (isMounted) {
          setError('No pudimos cargar tus mascotas. Intenta nuevamente.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadPets();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleOpenCreateModal = () => {
    // TODO (FE-03.3): Abrir PetFormModal en modo creación
    console.info('Abrir modal: Agregar Mascota');
  };

  const handleOpenEditModal = (pet: Pet) => {
    // TODO (FE-03.3): Abrir PetFormModal en modo edición con `pet`
    console.info('Abrir modal: Editar Mascota', pet);
  };

  const handleSelectPet = (petId: string) => {
    navigate(ROUTES.petDetail.replace(':id', petId));
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Encabezado de página */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mis Mascotas</h1>
          <p className="text-sm text-muted-foreground">
            Administra los perfiles, vacunas y planes de alimentación de tus compañeros.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          data-testid="add-pet-button"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs outline-none transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Agregar Mascota</span>
        </button>
      </div>

      {/* Estado de error */}
      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      {/* Estado de carga (Skeleton) */}
      {isLoading ? (
        <div
          aria-label="Cargando mascotas"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card"
            >
              <div className="aspect-4/3 w-full animate-pulse bg-muted" />
              <div className="flex flex-col gap-3 p-4">
                <div className="h-5 w-1/2 animate-pulse rounded bg-muted" />
                <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
                <div className="mt-2 h-4 w-full animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : pets.length === 0 ? (
        /* Estado vacío cuando hay 0 mascotas */
        <div
          data-testid="empty-pets-state"
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card px-6 py-14 text-center"
        >
          <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <Bone className="size-7" aria-hidden="true" />
          </span>
          <h2 className="text-lg font-bold text-foreground">
            Aún no tienes mascotas registradas
          </h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Agrega el perfil de tu primera mascota para llevar el control de sus vacunas, desparasitaciones y horarios de comida.
          </p>
          <button
            type="button"
            onClick={handleOpenCreateModal}
            data-testid="empty-add-pet-button"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground outline-none transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>Agregar Mascota</span>
          </button>
        </div>
      ) : (
        /* Grid de tarjetas */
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
              onEdit={handleOpenEditModal}
            />
          ))}
        </div>
      )}
    </div>
  );
}
