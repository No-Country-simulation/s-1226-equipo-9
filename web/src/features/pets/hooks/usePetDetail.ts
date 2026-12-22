import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ROUTES } from '@/router/paths';
import { usePetStore } from '@/store/petStore';
import { useToastStore } from '@/store/toastStore';
import type { UpdatePetPayload } from '../types/pet.types';

export function usePetDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { pets, isLoading, fetchPets, updatePet, removePet } = usePetStore();
  const showToast = useToastStore((s) => s.showToast);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    void fetchPets();
  }, [fetchPets]);

  const pet = pets.find((item) => item.id === id);

  const handleUpdate = async (payload: UpdatePetPayload, petId?: string) => {
    const targetId = petId ?? pet?.id;
    if (!targetId) return;
    const updated = await updatePet(targetId, payload);
    showToast(`Datos de ${updated.name} actualizados`, 'success');
  };

  const handleDelete = async () => {
    if (!pet) return;
    const confirmed = window.confirm(
      `¿Estás segura de que deseas eliminar a ${pet.name}? Esta acción no se puede deshacer.`,
    );
    if (!confirmed) return;

    try {
      setIsDeleting(true);
      await removePet(pet.id);
      showToast(`${pet.name} ha sido eliminada de tus mascotas`, 'success');
      navigate(ROUTES.pets, { replace: true });
    } catch {
      showToast('No se pudo eliminar la mascota. Intenta nuevamente.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    pet,
    isLoading,
    isEditOpen,
    setIsEditOpen,
    isDeleting,
    handleUpdate,
    handleDelete,
    goBack: () => navigate(ROUTES.pets),
  };
}
