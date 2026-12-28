import { useEffect, useState } from 'react';
import { usePetStore } from '@/store/petStore';
import { APPOINTMENT_VIEWS } from '../constants/appointment.constants';
import type {
  AppointmentDialog,
  AppointmentView,
} from '../types/appointment.types';
import { useAppointments } from './useAppointments';

export function useAppointmentsSection() {
  const [view, setView] = useState<AppointmentView>('ACTIVE');
  const [petId, setPetId] = useState('');
  const [dialog, setDialog] = useState<AppointmentDialog | null>(null);

  const { data: appointments, isPending, error, refetch } = useAppointments();
  const pets = usePetStore((state) => state.pets);
  const hasFetchedPets = usePetStore((state) => state.hasFetched);
  const fetchPets = usePetStore((state) => state.fetchPets);

  useEffect(() => {
    void fetchPets();
  }, [fetchPets]);

  const currentView =
    APPOINTMENT_VIEWS.find((option) => option.value === view) ??
    APPOINTMENT_VIEWS[0];

  const visibleAppointments = appointments?.filter(
    (appointment) =>
      currentView.statuses.includes(appointment.status) &&
      (!petId || appointment.petId === petId),
  );
  // La API ordena del más antiguo al más nuevo: sirve para los pendientes,
  // pero en los ya cerrados interesa ver primero el más reciente.
  if (view !== 'ACTIVE') visibleAppointments?.reverse();

  return {
    appointments: visibleAppointments,
    isEmpty: appointments?.length === 0,
    isPending,
    error,
    refetch,
    pets,
    hasNoPets: hasFetchedPets && pets.length === 0,
    currentView,
    setView,
    petId,
    setPetId,
    dialog,
    openDialog: setDialog,
    closeDialog: () => setDialog(null),
  };
}
