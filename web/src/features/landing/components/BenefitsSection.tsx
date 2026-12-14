import { BellRing, CalendarDays, Heart, PawPrint, ShieldCheck, Stethoscope } from 'lucide-react';
import { AnimatedContent } from '@/components/ui';

const benefits = [
  {
    icon: PawPrint,
    title: 'Cuidado con cariño',
    text: 'Cada pequeño hábito suma para que tengan una vida más feliz y saludable.'
  },
  {
    icon: Stethoscope,
    title: 'Su salud, siempre cerca',
    text: 'Ten a mano la información importante para acompañar cada etapa.'
  },
  {
    icon: BellRing,
    title: 'Recordatorios a tiempo',
    text: 'Vacunas, desparasitaciones y cuidados: sin depender de la memoria.'
  },
  {
    icon: CalendarDays,
    title: 'Citas organizadas',
    text: 'Planifica sus próximas visitas y mantén su rutina de bienestar al día.'
  },
  {
    icon: Heart,
    title: 'Rutinas que les hacen bien',
    text: 'Registra sus comidas y cuidados diarios desde un mismo lugar.'
  },
  {
    icon: ShieldCheck,
    title: 'Más calma para ti',
    text: 'Todo ordenado para que puedas enfocarte en disfrutar juntos.'
  }
];

export function BenefitsSection() {
  return (
    <section id="cuidado" className="bg-background px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <AnimatedContent className="mx-auto max-w-3xl text-center" distance={28} threshold={0.15} once={false}>
          <h2 className="font-sans text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Más momentos juntos. <span className="text-primary">Menos cosas en la cabeza.</span>
          </h2>
          <p className="mt-3 text-base font-medium text-foreground">
            Todo lo que necesitas para cuidar de ellos, en un mismo lugar.
          </p>
        </AnimatedContent>

        <AnimatedContent
          className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          distance={24}
          stagger={0.12}
          threshold={0.15}
          once={false}
        >
          {benefits.map(({ icon: Icon, title, text }) => (
            <article
              key={title}
              className="rounded-2xl border border-primary/10 bg-secondary/35 px-6 py-7 text-center shadow-sm transition-transform hover:-translate-y-1 sm:px-8 sm:py-9"
            >
              <Icon className="mx-auto text-primary" size={52} strokeWidth={1.8} aria-hidden="true" />
              <h3 className="mt-4 text-xl font-bold tracking-tight text-primary">{title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-foreground/80">{text}</p>
            </article>
          ))}
        </AnimatedContent>
      </div>
    </section>
  );
}
