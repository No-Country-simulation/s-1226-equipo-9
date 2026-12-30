import { useEffect, useRef, useState } from 'react';
import { CalendarClock, CalendarX2, Ellipsis } from 'lucide-react';

interface AppointmentMoreMenuProps {
  title: string;
  onReschedule: () => void;
  onCancel: () => void;
}

const itemClassName =
  'flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function AppointmentMoreMenu({
  title,
  onReschedule,
  onCancel,
}: AppointmentMoreMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    // Cerca del borde, el menú puede quedar fuera de la pantalla.
    panelRef.current?.scrollIntoView({ block: 'nearest' });

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      toggleRef.current?.focus();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const select = (action: () => void) => () => {
    setIsOpen(false);
    toggleRef.current?.focus();
    action();
  };

  return (
    <div
      ref={containerRef}
      className="relative"
      onBlur={({ relatedTarget, currentTarget }) => {
        if (relatedTarget && !currentTarget.contains(relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={isOpen}
        aria-label={`Más opciones de ${title}`}
        onClick={() => setIsOpen((current) => !current)}
        className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-muted aria-expanded:text-foreground"
      >
        <Ellipsis className="size-5" aria-hidden="true" />
      </button>

      {/* En celular abre hacia arriba para que no lo tape la barra inferior. */}
      {isOpen && (
        <div
          ref={panelRef}
          className="absolute right-0 bottom-full z-20 mb-1 w-48 scroll-my-20 md:top-full md:bottom-auto md:mt-1 md:mb-0 rounded-xl border border-border bg-card p-1.5 shadow-lg"
        >
          <button
            type="button"
            onClick={select(onReschedule)}
            aria-label={`Reprogramar ${title}`}
            className={itemClassName}
          >
            <CalendarClock className="size-4 shrink-0" aria-hidden="true" />
            Reprogramar
          </button>
          <button
            type="button"
            onClick={select(onCancel)}
            aria-label={`Cancelar turno ${title}`}
            className={`${itemClassName} text-destructive`}
          >
            <CalendarX2 className="size-4 shrink-0" aria-hidden="true" />
            Cancelar turno
          </button>
        </div>
      )}
    </div>
  );
}
