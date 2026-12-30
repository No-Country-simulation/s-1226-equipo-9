import { useFormContext } from 'react-hook-form';
import { Plus } from 'lucide-react';
import { Input } from '@/components/ui';
import { useProfessionals } from '@/features/professionals/hooks/useProfessionals';
import { usePetStore } from '@/store/petStore';
import type { Appointment, Professional } from '@/types/api';
import type { AppointmentFormValues } from '../schemas/appointment.schema';
import { NotesField } from './NotesField';
import { ScheduleFields } from './ScheduleFields';
import { SelectField, type SelectOption } from './SelectField';

interface AppointmentFormFieldsProps {
  appointment: Appointment | null;
  /** Profesional creado desde este formulario. */
  addedProfessional: Professional | null;
  /** Ubica el foco en el campo al volver de agregar un profesional. */
  isProfessionalFocused: boolean;
  onAddProfessional: () => void;
}

/** Mantiene el valor asignado como opción aunque la lista aún no cargue. */
const withCurrent = (
  options: SelectOption[],
  current?: SelectOption,
): SelectOption[] =>
  current && !options.some((option) => option.id === current.id)
    ? [current, ...options]
    : options;

function ProfessionalField({
  appointment,
  addedProfessional,
  isProfessionalFocused,
  onAddProfessional,
}: AppointmentFormFieldsProps) {
  const { register } = useFormContext<AppointmentFormValues>();
  const { data: professionals, isError } = useProfessionals();

  const current =
    appointment?.professionalId && appointment.professional
      ? { id: appointment.professionalId, name: appointment.professional.name }
      : undefined;
  const removedName = current
    ? undefined
    : appointment?.professionalSnapshot?.name;

  // El recién creado puede no estar todavía en la lista.
  const options = withCurrent(
    withCurrent(professionals ?? [], addedProfessional ?? undefined),
    current,
  );

  let hint: string | null = null;
  if (removedName) {
    hint = 'Ya no está en tu lista, pero el turno conserva sus datos.';
  } else if (isError) {
    hint = 'No se pudieron cargar tus profesionales. Puedes asignarlo después.';
  } else if (options.length === 0 && professionals) {
    hint = 'Aún no tienes profesionales. Puedes guardar el turno sin uno.';
  }

  return (
    <div className="flex flex-col gap-1.5">
      <SelectField
        label="Profesional (opcional)"
        emptyOption={
          <option value="">{removedName ?? 'Sin profesional'}</option>
        }
        options={options}
        hint={hint}
        autoFocus={isProfessionalFocused}
        {...register('professionalId')}
      />
      <button
        type="button"
        onClick={onAddProfessional}
        className="inline-flex cursor-pointer items-center gap-1 self-start rounded py-1 text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Plus className="size-4" aria-hidden="true" />
        Agregar profesional
      </button>
    </div>
  );
}

export function AppointmentFormFields(props: AppointmentFormFieldsProps) {
  const { appointment } = props;
  const pets = usePetStore((state) => state.pets);
  const {
    register,
    formState: { errors },
  } = useFormContext<AppointmentFormValues>();

  return (
    <>
      <SelectField
        label="Mascota *"
        emptyOption={
          <option value="" disabled>
            Selecciona una mascota
          </option>
        }
        options={withCurrent(pets, appointment?.pet)}
        error={errors.petId?.message}
        {...register('petId')}
      />

      <Input
        label="Motivo *"
        placeholder="Ej. Control anual"
        autoComplete="off"
        error={errors.title?.message}
        {...register('title')}
      />

      <ScheduleFields />
      <ProfessionalField {...props} />
      <NotesField
        label="Notas (opcional)"
        placeholder="Ej. Llevar la cartilla de vacunas"
        error={errors.notes?.message}
        {...register('notes')}
      />
    </>
  );
}
