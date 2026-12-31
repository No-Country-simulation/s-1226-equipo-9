import { Link } from 'react-router-dom';
import { ROUTES } from '@/router/paths';

const PHOTOS = [
  { src: '/landing/foto-toby.webp', alt: 'Toby, un gato siamés' },
  { src: '/landing/foto-luna.webp', alt: 'Luna, una perra mestiza' },
  { src: '/landing/foto-max.webp', alt: 'Max, un labrador' },
];

const CIRCLES = [
  '-right-16 -top-28 size-[32rem] max-lg:top-[60%]',
  '-top-16 right-4 size-96 max-lg:-right-24 max-lg:size-60',
  '-bottom-24 left-[55%] size-44 max-lg:-left-12',
];

export function ClosingSection() {
  return (
    <section className="bg-background px-4 pb-10 lg:px-5 lg:pb-24">
      <div className="relative mx-auto flex max-w-[75rem] flex-col gap-8 overflow-hidden rounded-[1.75rem] bg-linear-to-b from-brand-green-dark to-primary px-6 py-9 text-white lg:flex-row lg:items-center lg:justify-between lg:rounded-[2.5rem] lg:bg-linear-to-r lg:px-16 lg:py-20">
        {CIRCLES.map((position) => (
          <span
            key={position}
            aria-hidden="true"
            className={`absolute rounded-full bg-white/10 ${position}`}
          />
        ))}

        <div className="relative">
          <h2 className="landing-display max-w-xl text-[1.75rem] leading-tight lg:text-5xl">
            Que no se te pase la próxima vacuna
          </h2>
          <p className="mt-3 lg:mt-4 lg:text-lg">
            Agrega a tu mascota y empieza hoy.
          </p>
          <Link
            to={ROUTES.register}
            className="mt-6 flex min-h-14 items-center justify-center rounded-2xl bg-white px-12 text-lg font-bold text-accent-foreground transition-colors hover:bg-brand-green-light focus-visible:outline-white sm:inline-flex lg:mt-8"
          >
            Empezar
          </Link>
        </div>

        <div className="relative flex justify-center">
          {PHOTOS.map(({ src, alt }) => (
            <img
              key={src}
              src={src}
              alt={alt}
              width={400}
              height={400}
              loading="lazy"
              className="-ml-6 size-24 rounded-full border-[6px] border-white first:ml-0 lg:-ml-10 lg:size-44 lg:border-8"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
