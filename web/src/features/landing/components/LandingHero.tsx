import { ArrowDown, ArrowRight, CalendarDays, Heart, PawPrint, Sparkles, Stethoscope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatedContent } from '@/components/ui';
import { ROUTES } from '@/router/paths';

export function LandingHero() {
  return (
    <section
      id="inicio"
      className="relative isolate mx-auto grid max-w-7xl items-center gap-10 overflow-hidden px-5 pb-16 pt-8 sm:px-8 md:pb-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:px-12 lg:pt-14"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <PawPrint
          className="absolute -left-5 top-12 size-36 rotate-[-24deg] text-primary/25 blur-[2px] sm:left-8 sm:size-48"
          strokeWidth={2.5}
        />
        <PawPrint
          className="absolute left-[49%] top-[58%] size-24 rotate-[18deg] text-accent/70 blur-[3px] sm:size-32"
          strokeWidth={2.5}
        />
        <PawPrint
          className="absolute right-[-2rem] top-8 size-44 rotate-[24deg] text-primary/20 blur-[3px] sm:right-8 sm:size-56"
          strokeWidth={2.5}
        />
      </div>

      <AnimatedContent className="relative z-10" distance={32} threshold={0.15} once={false}>
        <h1 className="max-w-xl font-sans text-5xl font-semibold leading-[1.04] tracking-[-0.055em] text-balance sm:text-6xl lg:text-7xl">
          Su bienestar es <span className="text-primary">tu tranquilidad.</span>
        </h1>
        <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
          La vida con ellos ya es bastante movida. Organiza vacunas, citas y cuidados en un solo lugar, y
          disfruta más cada momento juntos.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            to={ROUTES.register}
            className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
          >
            Empieza a cuidar mejor <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <a
            href="#cuidado"
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-foreground hover:bg-secondary"
          >
            Conoce Pet Health <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
        <div className="mt-10 flex items-center gap-3 text-sm text-muted-foreground">
          <div className="flex -space-x-2" aria-hidden="true">
            <span className="flex size-9 items-center justify-center rounded-full border-2 border-background bg-secondary text-primary">
              <Heart size={14} />
            </span>
            <span className="flex size-9 items-center justify-center rounded-full border-2 border-background bg-accent text-accent-foreground">
              <Stethoscope size={14} />
            </span>
            <span className="flex size-9 items-center justify-center rounded-full border-2 border-background bg-muted text-foreground">
              <Sparkles size={14} />
            </span>
          </div>
          <span>Pequeños cuidados. Mucho amor.</span>
        </div>
      </AnimatedContent>

      <AnimatedContent className="relative mx-auto w-full max-w-2xl" distance={36} threshold={0.15} once={false}>
        <div className="relative aspect-[1.13/1]">
          <img
            src="/landing/dog-cutout.png"
            alt="Perro sentado junto a su recipiente de agua"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-contain object-left-bottom"
          />
          <img
            src="/landing/cat-cutout.png"
            alt="Gato acompañando al perro en el hero"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-contain object-right-bottom"
          />
        </div>
        <div className="absolute bottom-5 left-4 flex max-w-[230px] items-center gap-3 rounded-2xl bg-background p-3.5 shadow-xl sm:bottom-8 sm:left-[-1.5rem] sm:p-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <CalendarDays size={20} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-bold">Un cuidado menos que olvidar</span>
            <span className="mt-1 block text-xs text-muted-foreground">Recordatorios en el momento justo</span>
          </span>
        </div>
        <span className="absolute right-4 top-4 rounded-full bg-background/95 px-4 py-2 text-xs font-bold text-primary shadow-sm sm:right-6 sm:top-6">
          Hecho para sus mejores días
        </span>
      </AnimatedContent>
    </section>
  );
}
