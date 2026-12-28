import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { Input } from '@/components/ui';
import { toDateInputValue } from '@/utils/formatters';
import { VISIT_REASON_OPTIONS } from '../constants/appointment.constants';
import type { CompleteAppointmentFormValues } from '../schemas/completeAppointment.schema';
import { NotesField } from './NotesField';
import { SelectField } from './SelectField';

const SAVE_VISIT_OPTIONS = [
  {
    value: 'YES',
    label: 'Sí, crear la visita',
    description: 'Podrás revisar los datos antes de guardarla.',
  },
  {
    value: 'NO',
    label: 'No, solo marcarlo como realizado',
    description: 'Después no podrás crear la visita desde este turno.',
  },
] as const;

function SaveVisitField({ petName }: { petName: string }) {
  const {
    register,
    formState: { errors },
  } = useFormContext<CompleteAppointmentFormValues>();

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium wrap-anywhere">
        ¿Quieres guardarlo en el historial de salud de {petName}? *
      </legend>
      {SAVE_VISIT_OPTIONS.map(({ value, label, description }) => (
        <label
          key={value}
          className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 text-sm transition-colors focus-within:ring-2 focus-within:ring-ring has-checked:border-primary has-checked:bg-primary-soft"
        >
          <input
            type="radio"
            value={value}
            className="mt-0.5 size-4 shrink-0 accent-primary"
            {...register('saveVisit')}
          />
          <span>
            <span className="block font-medium">{label}</span>
            <span className="text-xs text-muted-foreground">{description}</span>
          </span>
        </label>
      ))}
      {errors.saveVisit && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {errors.saveVisit.message}
        </p>
      )}
    </fieldset>
  );
}

function VisitFields() {
  const [today] = useState(() => toDateInputValue(new Date()));
  const {
    register,
    formState: { errors },
  } = useFormContext<CompleteAppointmentFormValues>();

  return (
    <>
      <Input
        label="Título de la visita *"
        autoComplete="off"
        error={errors.title?.message}
        {...register('title')}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Motivo de consulta *"
          options={VISIT_REASON_OPTIONS}
          {...register('visitReason')}
        />
        <Input
          label="Fecha de la visita *"
          type="date"
          max={today}
          error={errors.appliedDate?.message}
          {...register('appliedDate')}
        />
      </div>
      <NotesField
        label="Notas médicas (opcional)"
        placeholder="Ej. Diagnóstico, tratamiento, indicaciones…"
        error={errors.notes?.message}
        {...register('notes')}
      />
    </>
  );
}

export function CompleteAppointmentFields({ petName }: { petName: string }) {
  const saveVisit = useWatch<CompleteAppointmentFormValues, 'saveVisit'>({
    name: 'saveVisit',
  });

  return (
    <>
      <SaveVisitField petName={petName} />
      {saveVisit === 'YES' && <VisitFields />}
    </>
  );
}
