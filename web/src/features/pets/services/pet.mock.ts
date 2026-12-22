import type { Pet } from '@/types/api';
import type { CreatePetPayload, UpdatePetPayload } from '../types/pet.types';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let mockPetsStore: Pet[] = [
  {
    id: 'pet-01',
    name: 'Max',
    species: 'Perro',
    breed: 'Golden Retriever',
    ageInMonths: 18,
    weight: 28.5,
    photoUrl: null,
  },
  {
    id: 'pet-02',
    name: 'Luna',
    species: 'Gato',
    breed: 'Siamés',
    ageInMonths: 8,
    weight: 4.2,
    photoUrl: null,
  },
];

export const petMockService = {
  async getAll(): Promise<Pet[]> {
    await delay(450);
    return [...mockPetsStore];
  },

  async getById(id: string): Promise<Pet> {
    await delay(300);
    const pet = mockPetsStore.find((item) => item.id === id);
    if (!pet) {
      throw new Error('Mascota no encontrada');
    }
    return { ...pet };
  },

  async create(payload: CreatePetPayload): Promise<Pet> {
    await delay(500);
    const newPet: Pet = {
      id: `pet-${Date.now()}`,
      name: payload.name,
      species: payload.species,
      breed: payload.breed,
      ageInMonths: payload.ageInMonths,
      weight: payload.weight,
      photoUrl: payload.photoUrl || null,
    };
    mockPetsStore = [newPet, ...mockPetsStore];
    return newPet;
  },

  async update(id: string, payload: UpdatePetPayload): Promise<Pet> {
    await delay(500);
    const index = mockPetsStore.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new Error('Mascota no encontrada');
    }
    const updated: Pet = {
      ...mockPetsStore[index],
      ...payload,
    };
    mockPetsStore[index] = updated;
    return updated;
  },

  async remove(id: string): Promise<void> {
    await delay(400);
    mockPetsStore = mockPetsStore.filter((item) => item.id !== id);
  },
};
