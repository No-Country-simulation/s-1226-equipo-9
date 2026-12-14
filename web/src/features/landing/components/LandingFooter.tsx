import { Link } from 'react-router-dom';
import { ROUTES } from '@/router/paths';

export function LandingFooter() {
  return (
    <footer className="mx-auto flex max-w-7xl flex-col gap-3 border-t border-border px-5 py-7 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
      <a href="#inicio" className="font-bold tracking-tight text-foreground">
        Pet Health
      </a>
      <p>Hecho con cariño para quienes cuidan con el corazón.</p>
      <Link to={ROUTES.login} className="font-medium text-primary hover:underline">
        Abrir la aplicación
      </Link>
    </footer>
  );
}
