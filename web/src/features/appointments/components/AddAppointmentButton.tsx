import { useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import { usePetStore } from '@/store/petStore';
import { AppointmentFormModal } from './AppointmentFormModal';
import { NoPetsState } from './NoPetsState';

/** Incluye su propio formulario: se usa en el Calendario y en el Dashboard. */
export function AddAppointmentButton() {
  const [isOpen, setIsOpen] = useState(false);
  const isLoadingPets = usePetStore((state) => state.isLoading);
  const hasNoPets = usePetStore(
    (state) => state.hasFetched && state.pets.length === 0,
  );
  const close = () => setIsOpen(false);

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        disabled={isLoadingPets}
        data-testid="add-appointment"
        className="shrink-0"
      >
        <CalendarPlus className="size-4" aria-hidden="true" />
        Agregar turno
      </Button>

      {isOpen && hasNoPets && (
        <Modal isOpen onClose={close} title="Agregar turno">
          <NoPetsState />
        </Modal>
      )}
      {isOpen && !hasNoPets && (
        <AppointmentFormModal appointment={null} onClose={close} />
      )}
    </>
  );
}
