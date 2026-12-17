import { apiClient } from '@/lib/api';
import type { Pet } from '@/types/api';
import type { CreatePetPayload, UpdatePetPayload } from '../types/pet.types';
import { mapPetError } from './pet.errors';
import { petMockService } from './pet.mock';

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

export const petService = {
  async getAll(): Promise<Pet[]> {
    if (USE_MOCKS) return petMockService.getAll();

    try {
      const { data } = await apiClient.get<Pet[]>('/pets');
      return data;
    } catch (error) {
      throw mapPetError(error, 'No se pudieron cargar tus mascotas');
    }
  },

  async getById(id: string): Promise<Pet> {
    if (USE_MOCKS) return petMockService.getById(id);

    try {
      const { data } = await apiClient.get<Pet>(`/pets/${id}`);
      return data;
    } catch (error) {
      throw mapPetError(error, 'No se pudo cargar el detalle de la mascota');
    }
  },

  async create(payload: CreatePetPayload): Promise<Pet> {
    if (USE_MOCKS) return petMockService.create(payload);

    try {
      const { data } = await apiClient.post<Pet>('/pets', payload);
      return data;
    } catch (error) {
      throw mapPetError(error, 'No se pudo registrar la mascota');
    }
  },

  async update(id: string, payload: UpdatePetPayload): Promise<Pet> {
    if (USE_MOCKS) return petMockService.update(id, payload);

    try {
      const { data } = await apiClient.patch<Pet>(`/pets/${id}`, payload);
      return data;
    } catch (error) {
      throw mapPetError(error, 'No se pudieron actualizar los datos de la mascota');
    }
  },

  async remove(id: string): Promise<void> {
    if (USE_MOCKS) return petMockService.remove(id);

    try {
      await apiClient.delete(`/pets/${id}`);
    } catch (error) {
      throw mapPetError(error, 'No se pudo eliminar la mascota');
    }
  },
};
