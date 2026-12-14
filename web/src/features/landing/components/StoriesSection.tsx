import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatedContent } from '@/components/ui';
import { ROUTES } from '@/router/paths';

export function StoriesSection() {
  return (
    <section id="historias" className="px-5 pb-16 sm:px-8 sm:pb-20 lg:px-12">
      <AnimatedContent
        className="relative mx-auto flex min-h-[360px] max-w-7xl items-center overflow-hidden rounded-[2rem] bg-foreground sm:min-h-[410px]"
        distance={40}
        threshold={0.15}
        once={false}
      >
        <img
          src="/landing/pet-health-hero.webp"
          alt="Un gato y un perro reciben atención veterinaria con cariño"
          loading="lazy"
          className="absolute inset-0 h-full w-full -scale-x-100 object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-primary/10 via-primary/75 to-primary/95"
          aria-hidden="true"
        />
        <div className="relative z-10 ml-auto w-full max-w-2xl px-6 py-12 text-primary-foreground sm:px-10 lg:px-14">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-foreground/85">
            Para quienes son familia
          </p>
          <h2 className="mt-4 font-sans text-3xl font-bold leading-tight tracking-tight text-balance sm:text-4xl lg:text-5xl">
            Su próxima etapa feliz empieza con <span className="text-accent">un pequeño paso.</span>
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-primary-foreground/90 sm:text-lg">
            Organiza sus cuidados, recibe recordatorios y disfruta con más calma de cada momento juntos.
          </p>
          <Link
            to={ROUTES.register}
            className="mt-6 inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-primary px-6 font-semibold text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5"
          >
            Empieza hoy <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </AnimatedContent>
    </section>
  );
}
