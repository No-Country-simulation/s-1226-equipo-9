import { useState } from 'react';
import { generatePath, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/router/paths';
import type { CareEventCategory } from '@/types/api';

interface CareItem {
  category: CareEventCategory;
  sourceId: string;
  petId: string;
}

/**
 * Los turnos abren su detalle; el resto lleva a la salud de la mascota.
 * `onOpenHealth` reemplaza esa navegación cuando ya se está en su perfil.
 */
export function useCareItemDetail(onOpenHealth?: () => void) {
  const navigate = useNavigate();
  const [appointmentId, setAppointmentId] = useState<string | null>(null);

  const openItem = ({ category, sourceId, petId }: CareItem) => {
    if (category === 'APPOINTMENT') setAppointmentId(sourceId);
    else if (onOpenHealth) onOpenHealth();
    else void navigate(generatePath(ROUTES.petDetail, { id: petId }));
  };

  return { appointmentId, openItem, closeDetail: () => setAppointmentId(null) };
}
