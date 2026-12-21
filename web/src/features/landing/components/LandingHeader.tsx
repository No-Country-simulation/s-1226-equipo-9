import { ArrowRight, HeartPulse } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/router/paths';

const navLinks = [
  { href: '#cuidado', label: 'El cuidado' },
  { href: '#como-funciona', label: 'Cómo funciona' },
  { href: '#producto', label: 'La app' },
  { href: '#historias', label: 'Historias' }
];

export function LandingHeader() {
  return (
    <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
      <a href="#inicio" className="flex items-center gap-2.5" aria-label="Pet Health, inicio">
        <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <HeartPulse size={22} strokeWidth={2.5} aria-hidden="true" />
        </span>
        <span className="font-sans text-lg font-bold tracking-tight">Pet Health</span>
      </a>

      <nav
        aria-label="Navegación principal"
        className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex"
      >
        {navLinks.map(({ href, label }) => (
          <a key={href} className="transition-colors hover:text-foreground" href={href}>
            {label}
          </a>
        ))}
      </nav>

      <Link
        to={ROUTES.login}
        className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background transition-transform hover:-translate-y-0.5"
      >
        Ir a mi cuenta <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </header>
  );
}
