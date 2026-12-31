import { Link } from 'react-router-dom';
import { ROUTES } from '@/router/paths';
import { HeroPhone } from './HeroPhone';
import { LandingHeader } from './LandingHeader';

export function LandingHero() {
  return (
    <section id="inicio" className="bg-background">
      <LandingHeader />

      <div className="mx-auto grid max-w-[77.5rem] items-center gap-10 px-4 pb-14 pt-5 lg:grid-cols-[1fr_33rem] lg:gap-8 lg:px-5 lg:pb-24 lg:pt-10">
        <div>
          <h1 className="landing-rise landing-display text-[clamp(2.2rem,5vw,4.5rem)] leading-[1.12]">
            Te ayudamos
            <br />
            a cuidar la salud
            <br />
            <span className="lg:text-primary">de tus mascotas</span>
          </h1>
          <p className="landing-rise mt-4 [--delay:0.1s] max-w-[34rem] leading-relaxed text-muted-foreground lg:mt-6 lg:text-[1.35rem]">
            Registra sus vacunas, visitas al veterinario y comidas en un solo
            lugar. Te avisamos antes de cada vacuna.
          </p>
          <Link
            to={ROUTES.register}
            className="landing-rise mt-6 flex [--delay:0.2s] min-h-14 items-center justify-center rounded-2xl bg-primary px-12 text-lg font-bold text-white transition-colors hover:bg-accent-foreground sm:inline-flex lg:mt-9 lg:min-h-[4.25rem] lg:text-xl"
          >
            Empezar
          </Link>
        </div>

        <div className="relative mx-auto flex aspect-[1/1.24] w-full max-w-[20.5rem] items-center justify-center lg:max-w-none">
          <div
            aria-hidden="true"
            className="landing-pop absolute top-1/2 aspect-square w-full -translate-y-1/2 rounded-full bg-brand-green-light"
          />
          <div className="landing-rise relative [--delay:0.15s]">
            <HeroPhone />
          </div>
          <img
            src="/landing/foto-toby.webp"
            alt="Toby, un gato siamés"
            width={400}
            height={400}
            className="landing-pop absolute right-0 [--delay:0.5s] top-[13%] hidden size-[8.6rem] rounded-full border-8 border-white lg:block xl:-right-5"
          />
          <img
            src="/landing/foto-luna.webp"
            alt="Luna, una perra mestiza"
            width={400}
            height={400}
            className="landing-pop absolute bottom-[8%] [--delay:0.6s] left-0 hidden size-40 rounded-full border-8 border-white lg:block xl:-left-12"
          />
        </div>
      </div>
    </section>
  );
}
