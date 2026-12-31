import { SectionHeading } from './SectionHeading';

const STEPS = [
  { title: 'Crea tu cuenta', text: 'Luego agrega a tu mascota.' },
  {
    title: 'Registra su última vacuna',
    text: 'Pon cuándo fue y cuándo toca la próxima.',
  },
  {
    title: 'Recibe el recordatorio',
    text: 'Te llega antes de la fecha, en la app.',
  },
];

export function StepsSection() {
  return (
    <section
      id="como-funciona"
      className="mx-auto max-w-[77.5rem] px-4 py-14 lg:px-5 lg:py-28"
    >
      <SectionHeading title="Empieza en tres pasos" />
      <ol className="mt-8 grid gap-7 md:grid-cols-3 lg:mt-14 lg:gap-12">
        {STEPS.map(({ title, text }, index) => (
          <li key={title} className="flex gap-4 md:block">
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-bold text-white lg:size-14 lg:text-2xl"
            >
              {index + 1}
            </span>
            <div className="md:mt-5">
              <h3 className="text-lg font-bold tracking-tight lg:text-2xl">
                {title}
              </h3>
              <p className="mt-1.5 leading-relaxed text-muted-foreground">
                {text}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
