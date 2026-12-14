import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatedContent } from '@/components/ui';
import { ROUTES } from '@/router/paths';

export function HowItWorksSection() {
  return (
    <section
      id="como-funciona"
      className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:px-12"
    >
      <AnimatedContent distance={28} threshold={0.15} once={false}>
        <p className="font-serif text-lg font-semibold italic tracking-tight text-primary sm:text-xl">
          Un lugar para cada detalle
        </p>
        <h2 className="mt-4 max-w-xl font-sans text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Su rutina de salud, hecha a su medida.
        </h2>
      </AnimatedContent>

      <AnimatedContent
        className="flex flex-col gap-5 border-l-2 border-primary/20 pl-6 sm:pl-8"
        distance={28}
        reverse
        threshold={0.15}
        once={false}
      >
        <p className="text-base leading-relaxed text-muted-foreground">
          Añade a tus compañeros, registra sus cuidados y deja que Pet Health te avise de lo que viene. Desde la
          próxima vacuna hasta la hora de su comida.
        </p>
        <Link
          to={ROUTES.register}
          className="inline-flex w-fit items-center gap-2 font-semibold text-primary hover:gap-3"
        >
          Organiza su cuidado <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </AnimatedContent>
    </section>
  );
}
