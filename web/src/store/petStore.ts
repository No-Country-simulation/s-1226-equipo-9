import { create } from 'zustand';
import type { Pet } from '@/types/api';
import type { CreatePetPayload, UpdatePetPayload } from '@/features/pets/types/pet.types';
import { petService } from '@/features/pets/services/petService';

interface PetState {
  pets: Pet[];
  isLoading: boolean;
  error: string | null;
  hasFetched: boolean;

  fetchPets: (force?: boolean) => Promise<void>;
  addPet: (payload: CreatePetPayload) => Promise<Pet>;
  updatePet: (id: string, payload: UpdatePetPayload) => Promise<Pet>;
  removePet: (id: string) => Promise<void>;
  resetPets: () => void;
}

let sessionVersion = 0;

async function runSessionMutation<T>(
  action: () => Promise<T>,
  onSuccess: (result: T) => void,
): Promise<T> {
  const requestVersion = sessionVersion;
  const result = await action();
  if (requestVersion === sessionVersion) {
    onSuccess(result);
  }
  return result;
}

export const usePetStore = create<PetState>((set, get) => ({
  pets: [],
  isLoading: false,
  error: null,
  hasFetched: false,

  fetchPets: async (force = false) => {
    if (get().hasFetched && !force) return;

    const requestVersion = sessionVersion;
    try {
      set({ isLoading: true, error: null });
      const data = await petService.getAll();
      if (requestVersion === sessionVersion) {
        set({ pets: data, hasFetched: true });
      }
    } catch {
      if (requestVersion === sessionVersion) {
        set({ error: 'No pudimos cargar tus mascotas. Intenta nuevamente.' });
      }
    } finally {
      if (requestVersion === sessionVersion) {
        set({ isLoading: false });
      }
    }
  },

  addPet: (payload) =>
    runSessionMutation(
      () => petService.create(payload),
      (created) => set((state) => ({ pets: [created, ...state.pets] })),
    ),

  updatePet: (id, payload) =>
    runSessionMutation(
      () => petService.update(id, payload),
      (updated) => set((state) => ({
        pets: state.pets.map((pet) => (pet.id === id ? updated : pet)),
      })),
    ),

  removePet: (id) =>
    runSessionMutation(
      () => petService.remove(id),
      () => set((state) => ({
        pets: state.pets.filter((pet) => pet.id !== id),
      })),
    ),

  resetPets: () => {
    sessionVersion += 1;
    set({ pets: [], isLoading: false, error: null, hasFetched: false });
  },
}));
