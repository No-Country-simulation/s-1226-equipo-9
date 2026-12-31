import { useId, type KeyboardEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui';
import type { NutritionPlanFormValues } from '../schemas/nutrition.schema';

interface FeedingTimesFieldProps {
  onAdd: () => void;
  onRemove: (time: string) => void;
}

export function FeedingTimesField({ onAdd, onRemove }: FeedingTimesFieldProps) {
  const id = useId();
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<NutritionPlanFormValues>();
  const [times, newTime] = useWatch({
    control,
    name: ['feedingTimes', 'newTime'],
  });
  const error = errors.feedingTimes?.message;

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter') return;
    // Enter agrega el horario en lugar de enviar el formulario.
    event.preventDefault();
    onAdd();
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        Horarios de comida *
      </label>

      {times.length > 0 && (
        <ul aria-label="Horarios agregados" className="flex flex-wrap gap-2">
          {times.map((time) => (
            <li
              key={time}
              className="flex items-center gap-1 rounded-full bg-primary-soft py-1 pr-1 pl-3 text-sm font-medium text-accent-foreground"
            >
              {time}
              <button
                type="button"
                onClick={() => onRemove(time)}
                aria-label={`Quitar ${time}`}
                className="cursor-pointer rounded-full p-1 hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <input
          id={id}
          type="time"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onKeyDown={handleKeyDown}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          {...register('newTime')}
        />
        <Button
          type="button"
          variant="outline"
          onClick={onAdd}
          disabled={!newTime}
        >
          <Plus className="size-4" aria-hidden="true" />
          Añadir
        </Button>
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}
