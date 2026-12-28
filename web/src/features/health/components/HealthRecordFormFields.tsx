import { useId } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import type { HealthRecordType, VisitReason } from '@/types/api';
import { Input } from '@/components/ui';
import { getTodayDateOnly } from '@/utils/formatters';
import {
  HEALTH_RECORD_FORM_COPY,
  HEALTH_RECORD_TYPE_ICONS,
  HEALTH_RECORD_TYPE_LABELS,
  VISIT_REASON_LABELS,
} from '../constants/healthRecord.constants';
import type { HealthRecordFormValues } from '../schemas/healthRecord.schema';

const TYPES = Object.keys(HEALTH_RECORD_TYPE_LABELS) as HealthRecordType[];
const REASONS = Object.keys(VISIT_REASON_LABELS) as VisitReason[];

const FIELD_CLASS =
  'w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

interface TypeChangeProps {
  onTypeChange: () => void;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-xs font-medium text-destructive">
      {message}
    </p>
  );
}

function TypeSelector({ onTypeChange }: TypeChangeProps) {
  const { register } = useFormContext<HealthRecordFormValues>();

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">Tipo de registro *</legend>
      <div className="grid grid-cols-3 gap-2">
        {TYPES.map((type) => {
          const Icon = HEALTH_RECORD_TYPE_ICONS[type];
          return (
            <label
              key={type}
              className="relative flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-border px-1 py-3 text-center text-xs font-medium text-muted-foreground transition-colors focus-within:ring-2 focus-within:ring-ring has-checked:border-primary has-checked:bg-primary-soft has-checked:text-accent-foreground"
            >
              <input
                type="radio"
                value={type}
                className="sr-only"
                {...register('type', { onChange: onTypeChange })}
              />
              <Icon className="size-5" aria-hidden="true" />
              {HEALTH_RECORD_TYPE_LABELS[type]}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function VisitReasonField() {
  const id = useId();
  const {
    register,
    formState: { errors },
  } = useFormContext<HealthRecordFormValues>();

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        Motivo de consulta *
      </label>
      <select
        id={id}
        aria-invalid={Boolean(errors.visitReason)}
        className={FIELD_CLASS}
        {...register('visitReason')}
      >
        <option value="" disabled>
          Selecciona un motivo
        </option>
        {REASONS.map((reason) => (
          <option key={reason} value={reason}>
            {VISIT_REASON_LABELS[reason]}
          </option>
        ))}
      </select>
      <FieldError message={errors.visitReason?.message} />
    </div>
  );
}

function DateFields({ type }: { type: HealthRecordType }) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<HealthRecordFormValues>();
  const appliedDate = useWatch({ control, name: 'appliedDate' });
  const copy = HEALTH_RECORD_FORM_COPY[type];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input
        label={copy.appliedDate}
        type="date"
        max={getTodayDateOnly()}
        helperText={copy.appliedDateHelp}
        error={errors.appliedDate?.message}
        {...register('appliedDate', { deps: ['nextDueDate'] })}
      />
      <Input
        label={copy.nextDueDate}
        type="date"
        min={appliedDate}
        error={errors.nextDueDate?.message}
        {...register('nextDueDate')}
      />
    </div>
  );
}

export function HealthRecordFormFields({ onTypeChange }: TypeChangeProps) {
  const notesId = useId();
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<HealthRecordFormValues>();
  const type = useWatch({ control, name: 'type' });
  const copy = HEALTH_RECORD_FORM_COPY[type];

  return (
    <>
      <TypeSelector onTypeChange={onTypeChange} />

      <Input
        label={copy.title}
        placeholder={copy.titlePlaceholder}
        autoComplete="off"
        error={errors.title?.message}
        {...register('title')}
      />

      {type === 'VET_VISIT' && <VisitReasonField />}

      {type === 'DEWORMING' && (
        <Input
          label="Dosis (opcional)"
          placeholder="Ej. 1 comprimido / 10 kg"
          autoComplete="off"
          error={errors.dosage?.message}
          {...register('dosage')}
        />
      )}

      <DateFields type={type} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor={notesId} className="text-sm font-medium">
          Notas médicas (opcional)
        </label>
        <textarea
          id={notesId}
          rows={3}
          placeholder="Ej. Tratamiento, veterinario, reacciones…"
          aria-invalid={Boolean(errors.notes)}
          className={FIELD_CLASS}
          {...register('notes')}
        />
        <FieldError message={errors.notes?.message} />
      </div>
    </>
  );
}
