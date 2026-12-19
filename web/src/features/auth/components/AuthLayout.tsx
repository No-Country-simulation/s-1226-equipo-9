import type { ReactNode } from 'react';
import { Link,NavLink } from 'react-router-dom';
import { PawPrint } from 'lucide-react';
import { ROUTES } from '@/router/paths';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  showTabs?: boolean;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children, showTabs=true }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col justify-center bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link
          to={ROUTES.home}
          className="flex items-center justify-center gap-2 text-primary font-bold text-xl tracking-tight"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <PawPrint className="h-5 w-5" />
          </span>
          <span>Pet Health Tracker</span>
        </Link>

        <h1 className="mt-6 text-center text-2xl font-bold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          {subtitle}
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
         <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          {showTabs && (
            <div
              role="tablist"
              aria-label="Acceso"
              className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1"
            >
              <NavLink
                to={ROUTES.login}
                role="tab"
                className={({ isActive }) =>
                  `rounded-lg py-2 text-center text-sm font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isActive
                      ? 'bg-card text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`
                }
              >
                Iniciar Sesión
              </NavLink>
              <NavLink
                to={ROUTES.register}
                role="tab"
                className={({ isActive }) =>
                  `rounded-lg py-2 text-center text-sm font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isActive
                      ? 'bg-card text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`
                }
              >
                Registrarse
              </NavLink>
            </div>
          )}

          {children}
        </div>
      </div>
    </div>
  );
}