import { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui';
import { toDateInputValue } from '@/utils/formatters';
import type { ScheduleFormValues } from '../schemas/appointment.schema';

/** Fecha y hora, compartidas por el alta, la edición y la reprogramación. */
export function ScheduleFields() {
  const [today] = useState(() => toDateInputValue(new Date()));
  const {
    register,
    getValues,
    trigger,
    formState: { errors },
  } = useFormContext<ScheduleFormValues>();

  /** La fecha y la hora dependen entre sí, pero no se marca un campo vacío. */
  const revalidate = (field: keyof ScheduleFormValues) => () => {
    if (getValues(field)) void trigger(field);
  };

  return (
    <div className="grid grid-cols-2 gap-4">
      <Input
        label="Fecha *"
        type="date"
        min={today}
        error={errors.scheduledDate?.message}
        {...register('scheduledDate', {
          onChange: revalidate('scheduledTime'),
        })}
      />
      <Input
        label="Hora *"
        type="time"
        error={errors.scheduledTime?.message}
        {...register('scheduledTime', {
          onChange: revalidate('scheduledDate'),
        })}
      />
    </div>
  );
}
