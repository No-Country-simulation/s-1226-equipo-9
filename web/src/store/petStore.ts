import { create } from 'zustand';
import type { Pet } from '@/types/api';
import type { CreatePetPayload, UpdatePetPayload } from '@/features/pets/types/pet.types';
import { petMockService } from '@/features/pets/services/pet.mock';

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

export const usePetStore = create<PetState>((set, get) => ({
  pets: [],
  isLoading: false,
  error: null,
  hasFetched: false,

  fetchPets: async (force = false) => {
    if (get().hasFetched && !force) return;

    try {
      set({ isLoading: true, error: null });
      const data = await petMockService.getAll();
      set({ pets: data, hasFetched: true });
    } catch {
      set({ error: 'No pudimos cargar tus mascotas. Intenta nuevamente.' });
    } finally {
      set({ isLoading: false });
    }
  },

  addPet: async (payload) => {
    const created = await petMockService.create(payload);
    set((state) => ({ pets: [created, ...state.pets] }));
    return created;
  },

  updatePet: async (id, payload) => {
    const updated = await petMockService.update(id, payload);
    set((state) => ({
      pets: state.pets.map((pet) => (pet.id === id ? updated : pet)),
    }));
    return updated;
  },

  removePet: async (id) => {
    await petMockService.remove(id);
    set((state) => ({
      pets: state.pets.filter((pet) => pet.id !== id),
    }));
  },

  resetPets: () => {
    set({ pets: [], isLoading: false, error: null, hasFetched: false });
  },
}));
