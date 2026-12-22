import { useState } from "react";
import { Cat, Dog, PawPrint, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/router/paths";
import { usePetStore } from "@/store/petStore";
import type { CreatePetPayload } from "@/features/pets/types/pet.types";
import { PetFormModal } from "@/features/pets/components/PetFormModal";

export function PetsCarouselSection() {
  const navigate = useNavigate();
  const pets = usePetStore((state) => state.pets);
  const isLoading = usePetStore((state) => state.isLoading);
  const addPet = usePetStore((state) => state.addPet);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const handleCreatePet = async (payload: CreatePetPayload) => {
    await addPet(payload);
  };

  return (
    <section aria-labelledby="pets-carousel" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 id="pets-carousel" className="text-lg font-bold">
          Tus mascotas
        </h2>
        <button
          type="button"
          onClick={() => navigate(ROUTES.pets)}
          className="text-sm font-medium text-primary hover:underline"
        >
          Ver todas
        </button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          data-testid="dashboard-add-pet-button"
          className="flex w-28 shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/40 bg-primary-soft/50 p-3 text-center text-primary outline-none transition-colors hover:bg-primary-soft focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="flex size-16 items-center justify-center rounded-full bg-card">
            <Plus className="size-6" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold">Agregar Mascota</span>
        </button>

        {isLoading
          ? [1, 2].map((item) => (
              <div
                key={item}
                className="flex w-28 shrink-0 flex-col items-center gap-2 rounded-2xl border border-border bg-card p-3"
              >
                <div className="size-16 animate-pulse rounded-full bg-muted" />
                <div className="h-4 w-16 animate-pulse rounded bg-muted" />
                <div className="h-3 w-12 animate-pulse rounded bg-muted" />
              </div>
            ))
          : pets.map((pet) => {
              const SpeciesIcon =
                pet.species === "Perro"
                  ? Dog
                  : pet.species === "Gato"
                    ? Cat
                    : PawPrint;

              return (
                <button
                  key={pet.id}
                  type="button"
                  onClick={() =>
                    navigate(ROUTES.petDetail.replace(":id", pet.id))
                  }
                  className="flex w-28 shrink-0 flex-col items-center gap-2 rounded-2xl border border-border bg-card p-3 text-center outline-none transition-colors hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {pet.photoUrl ? (
                    <img
                      src={pet.photoUrl}
                      alt={pet.name}
                      className="size-16 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
                      <SpeciesIcon className="size-7" aria-hidden="true" />
                    </span>
                  )}

                  <div className="w-full min-w-0">
                    <p className="truncate text-sm font-bold text-foreground">
                      {pet.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {pet.species}
                    </p>
                  </div>
                </button>
              );
            })}
      </div>

      <PetFormModal
        key={isCreateModalOpen ? "create-dashboard" : "closed-dashboard"}
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreatePet}
      />
    </section>
  );
}
