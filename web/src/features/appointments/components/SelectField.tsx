import { useId, type ComponentProps, type ReactNode } from 'react';

export interface SelectOption {
  id: string;
  name: string;
}

interface SelectFieldProps extends ComponentProps<'select'> {
  label: string;
  options: SelectOption[];
  /** Opción vacía que encabeza la lista. */
  emptyOption?: ReactNode;
  error?: string;
  hint?: ReactNode;
}

export function SelectField({
  label,
  options,
  emptyOption,
  error,
  hint,
  ...props
}: SelectFieldProps) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        {...props}
      >
        {emptyOption}
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
