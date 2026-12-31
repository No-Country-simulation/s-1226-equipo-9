import { Paperclip, Soup, Stethoscope } from 'lucide-react';
import { SectionHeading } from './SectionHeading';

const FEATURES = [
  {
    icon: Stethoscope,
    title: 'Historial de salud',
    text: 'Guarda sus vacunas y visitas al veterinario.',
    color: 'bg-brand-pending-soft text-destructive',
  },
  {
    icon: Soup,
    title: 'Alimentación',
    text: 'Registra qué come cada una y a qué hora.',
    color: 'bg-alert-soft text-alert-foreground',
  },
  {
    icon: Paperclip,
    title: 'Fotos y documentos',
    text: 'Adjunta sus recetas y su carné de vacunas.',
    color: 'bg-brand-green-light text-accent-foreground',
  },
];

export function FeaturesSection() {
  return (
    <section id="que-hace" className="bg-background">
      <div className="mx-auto max-w-[77.5rem] px-4 py-14 lg:px-5 lg:py-28">
        <SectionHeading title="¿Qué puedes hacer en la app?" />
        <ul className="mt-8 grid gap-5 md:grid-cols-3 lg:mt-14 lg:gap-6">
          {FEATURES.map(({ icon: Icon, title, text, color }) => (
            <li
              key={title}
              className="flex gap-4 rounded-3xl border border-border bg-white p-5 md:block lg:p-8 lg:pt-10"
            >
              <span
                className={`flex size-12 shrink-0 items-center justify-center rounded-full lg:size-14 ${color}`}
              >
                <Icon className="size-6 lg:size-7" aria-hidden="true" />
              </span>
              <div className="md:mt-6 lg:mt-8">
                <h3 className="text-lg font-bold tracking-tight lg:text-xl">
                  {title}
                </h3>
                <p className="mt-1.5 leading-relaxed text-muted-foreground">
                  {text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
