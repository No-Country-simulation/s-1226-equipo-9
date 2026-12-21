import { Camera } from 'lucide-react';
import { AnimatedContent } from '@/components/ui';

const productViews = [
  { id: 'resumen', title: 'Resumen de bienestar', description: 'Una vista rápida de sus próximos cuidados.' },
  { id: 'mascotas', title: 'Perfil de cada mascota', description: 'Su información importante, siempre a mano.' },
  { id: 'agenda', title: 'Agenda y recordatorios', description: 'Vacunas, citas y rutinas en un mismo lugar.' }
];

export function ProductPreviewSection() {
  return (
    <section id="producto" className="bg-secondary/30 px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <AnimatedContent className="mx-auto max-w-2xl text-center" distance={28} threshold={0.15} once={false}>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Una mirada a Pet Health</p>
          <h2 className="mt-3 font-sans text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Todo su cuidado, a la vista.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Estamos preparando un recorrido por la app. Aquí podrás ver cómo organizar su salud, sus rutinas y sus
            próximos cuidados.
          </p>
        </AnimatedContent>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {productViews.map(({ id, title, description }) => (
            <figure key={id} className="rounded-3xl border border-primary/10 bg-background p-3 shadow-sm sm:p-4">
              <div
                data-screenshot-slot={id}
                className="flex aspect-[4/3] items-center justify-center rounded-2xl border border-dashed border-primary/30 bg-secondary/45 px-5 text-center"
              >
                <div className="flex flex-col items-center gap-3">
                  <span className="flex size-12 items-center justify-center rounded-full bg-background text-primary shadow-sm">
                    <Camera size={21} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold text-primary">Espacio para captura</span>
                </div>
              </div>
              <figcaption className="px-2 pb-2 pt-4">
                <h3 className="font-semibold tracking-tight">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
