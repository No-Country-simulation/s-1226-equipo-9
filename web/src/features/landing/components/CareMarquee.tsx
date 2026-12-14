import { PawPrint } from 'lucide-react';

const careItems = [
  'Vacunas al día',
  'Rutinas de cuidado',
  'Recordatorios inteligentes',
  'Historial de salud',
  'Citas organizadas',
  'Bienestar en un solo lugar'
];

export function CareMarquee() {
  return (
    <section
      aria-label="Cuidados que Pet Health te ayuda a organizar"
      className="overflow-hidden bg-primary py-4 text-primary-foreground"
    >
      <p className="sr-only">
        Vacunas al día, rutinas de cuidado, recordatorios inteligentes, historial de salud, citas organizadas y
        bienestar en un solo lugar.
      </p>
      <div className="landing-marquee flex w-max" aria-hidden="true">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center gap-7 px-4 sm:gap-10 sm:px-5">
            {careItems.map((item) => (
              <span
                key={item}
                className="flex items-center gap-7 whitespace-nowrap text-sm font-semibold sm:gap-10 sm:text-base"
              >
                {item}
                <PawPrint className="size-4 shrink-0 text-accent" fill="currentColor" strokeWidth={1.5} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
