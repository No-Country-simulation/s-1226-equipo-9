import { Link } from 'react-router-dom';
import { ROUTES } from '@/router/paths';
import { scrollToSection } from '../utils/scrollToSection';
import { BrandLogo } from './BrandLogo';

const NAV_LINKS = [
  { href: '#app', label: 'La app' },
  { href: '#que-hace', label: 'Qué hace' },
  { href: '#como-funciona', label: 'Cómo funciona' },
  { href: '#preguntas', label: 'Preguntas' },
];

export function LandingHeader() {
  return (
    <header className="mx-auto flex w-full max-w-[77.5rem] items-center justify-between gap-4 px-4 py-3 lg:px-5 lg:py-5">
      <BrandLogo />

      <nav aria-label="Navegación principal" className="hidden md:flex">
        {NAV_LINKS.map(({ href, label }) => (
          <a
            key={href}
            href={href}
            onClick={scrollToSection}
            className="inline-flex min-h-11 items-center px-3 font-medium transition-colors hover:text-accent-foreground lg:px-4"
          >
            {label}
          </a>
        ))}
      </nav>

      <Link
        to={ROUTES.login}
        className="inline-flex min-h-11 items-center rounded-xl border border-muted-foreground/60 bg-white px-3 text-sm font-bold text-accent-foreground transition-colors hover:border-accent-foreground hover:bg-primary-soft lg:min-h-14 lg:rounded-2xl lg:px-7 lg:text-base"
      >
        Iniciar sesión
      </Link>
    </header>
  );
}
