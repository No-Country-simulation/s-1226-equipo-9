import type { LucideIcon } from 'lucide-react';

interface CardActionProps {
  label: string;
  icon: LucideIcon;
  className: string;
  onClick: () => void;
}

/** Botón de solo ícono para las acciones de una tarjeta. */
export function CardAction({
  label,
  icon: Icon,
  className,
  onClick,
}: CardActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  );
}
