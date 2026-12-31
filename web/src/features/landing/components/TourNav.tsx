import { TOUR_STEPS } from '../constants/tourSteps';

interface TourNavProps {
  active: number;
  onSelect: (index: number) => void;
}

/** El fondo oscuro (`thumb`) lo mueve el scroll, desde `animateTour`. */
export function TourNav({ active, onSelect }: TourNavProps) {
  return (
    <nav
      aria-label="Pantallas de la app"
      className="absolute inset-x-4 top-4 z-10 mx-auto max-w-[27rem] rounded-full bg-white/75 p-1 shadow-sm lg:top-[5svh]"
    >
      <div className="relative grid grid-cols-4">
        <span
          data-tour="thumb"
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-1/4 rounded-full bg-foreground"
        />
        {TOUR_STEPS.map(({ id, label }, index) => (
          <button
            key={id}
            type="button"
            aria-current={index === active ? 'step' : undefined}
            onClick={() => onSelect(index)}
            className="relative min-h-11 cursor-pointer rounded-full text-xs font-semibold transition-colors duration-200 hover:text-accent-foreground aria-[current=step]:text-white min-[360px]:text-sm lg:text-base"
          >
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}
