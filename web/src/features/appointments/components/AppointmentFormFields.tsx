import type { ReactNode } from 'react';
import { useFormContext } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui';
import { useProfessionals } from '@/features/professionals/hooks/useProfessionals';
import { ROUTES } from '@/router/paths';
import { usePetStore } from '@/store/petStore';
import type { Appointment } from '@/types/api';
import type { AppointmentFormValues } from '../schemas/appointment.schema';
import { NotesField } from './NotesField';
import { ScheduleFields } from './ScheduleFields';
import { SelectField, type SelectOption } from './SelectField';

interface AppointmentFormFieldsProps {
  appointment: Appointment | null;
}

/** Mantiene el valor asignado como opción aunque la lista aún no cargue. */
const withCurrent = (
  options: SelectOption[],
  current?: SelectOption,
): SelectOption[] =>
  current && !options.some((option) => option.id === current.id)
    ? [current, ...options]
    : options;

function NoProfessionalsHint() {
  return (
    <>
      Aún no tienes profesionales guardados.{' '}
      <Link
        to={ROUTES.professionals}
        className="font-medium text-primary hover:underline"
      >
        Agregar uno
      </Link>
    </>
  );
}

function ProfessionalField({ appointment }: AppointmentFormFieldsProps) {
  const { register } = useFormContext<AppointmentFormValues>();
  const { data: professionals, isError } = useProfessionals();

  const current =
    appointment?.professionalId && appointment.professional
      ? { id: appointment.professionalId, name: appointment.professional.name }
      : undefined;
  const removedName = current
    ? undefined
    : appointment?.professionalSnapshot?.name;

  let hint: ReactNode = null;
  if (removedName) {
    hint = 'Ya no está en tu lista, pero el turno conserva sus datos.';
  } else if (isError) {
    hint = 'No se pudieron cargar tus profesionales. Puedes asignarlo después.';
  } else if (professionals?.length === 0) {
    hint = <NoProfessionalsHint />;
  }

  return (
    <SelectField
      label="Profesional (opcional)"
      emptyOption={<option value="">{removedName ?? 'Sin profesional'}</option>}
      options={withCurrent(professionals ?? [], current)}
      hint={hint}
      {...register('professionalId')}
    />
  );
}

export function AppointmentFormFields({
  appointment,
}: AppointmentFormFieldsProps) {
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
      <ProfessionalField appointment={appointment} />
      <NotesField
        label="Notas (opcional)"
        placeholder="Ej. Llevar la cartilla de vacunas"
        error={errors.notes?.message}
        {...register('notes')}
      />
    </>
  );
}
