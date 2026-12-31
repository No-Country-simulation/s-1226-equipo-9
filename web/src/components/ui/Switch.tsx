import type { ComponentProps, ReactNode } from 'react';

interface SwitchProps extends Omit<ComponentProps<'input'>, 'type' | 'role'> {
  label: ReactNode;
}

/** Interruptor con su texto a la izquierda; toda la fila es clicable. */
export function Switch({ label, className = '', ...props }: SwitchProps) {
  return (
    <label
      className={`relative flex cursor-pointer items-center justify-between gap-3 text-sm has-disabled:cursor-not-allowed has-disabled:opacity-60 ${className}`}
    >
      <span>{label}</span>
      <input type="checkbox" role="switch" className="peer sr-only" {...props} />
      <span
        aria-hidden="true"
        className="h-5 w-9 shrink-0 rounded-full bg-muted-foreground/60 p-0.5 transition-colors after:block after:size-4 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-primary peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2"
      />
    </label>
  );
}
