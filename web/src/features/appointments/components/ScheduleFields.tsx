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
    formState: { errors },
  } = useFormContext<ScheduleFormValues>();

  return (
    <div className="grid grid-cols-2 gap-4">
      <Input
        label="Fecha *"
        type="date"
        min={today}
        error={errors.scheduledDate?.message}
        {...register('scheduledDate')}
      />
      <Input
        label="Hora *"
        type="time"
        error={errors.scheduledTime?.message}
        {...register('scheduledTime', { deps: ['scheduledDate'] })}
      />
    </div>
  );
}
