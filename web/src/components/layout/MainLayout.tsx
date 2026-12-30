import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { NotificationsMenu } from '@/features/reminders/components/NotificationsMenu';
import {ROUTES} from '@/router/paths';
import { useAuthStore } from '@/store/authStore';
import { PawPrint, LogOut,LayoutDashboard,CalendarDays, Stethoscope } from "lucide-react";

const NAV_ITEMS = [
  { to: ROUTES.dashboard, label: "Resumen", icon: LayoutDashboard },
  { to: ROUTES.pets, label: "Mascotas", icon: PawPrint },
  { to: ROUTES.calendar, label: "Calendario", icon: CalendarDays },
  { to: ROUTES.professionals, label: "Profesionales", icon: Stethoscope },
] as const;


export function MainLayout() {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };


  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      {/* Header superior (Logo + Nav Desktop + Logout) */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link
            to={ROUTES.dashboard}
            className="flex items-center gap-2 font-bold text-primary text-lg"
          >
            <PawPrint className="size-6" aria-hidden="true" />
            <span>PetHealth</span>
          </Link>

          {/* Navegación Desktop (en medio del logo y logout) */}
          <nav
            aria-label="Principal"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium outline-none transition-colors focus-visible:bg-muted ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`
                }
              >
                <Icon className="size-4" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Usuario y botón Logout */}
          <div className="flex items-center gap-3">
            {user?.name && (
              <span className="hidden text-sm text-muted-foreground lg:inline">
                {user.name}
              </span>
            )}
            <NotificationsMenu />
            <button
              type="button"
              onClick={handleLogout}
              data-testid="logout-button"
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              className="inline-flex items-center gap-2 rounded-lg p-2 text-sm font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:bg-muted"
            >
              <LogOut className="size-5" aria-hidden="true" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-20 sm:px-6 md:pb-8 lg:px-8">
        <Outlet />
      </main>

      {/* Navegación Inferior Mobile */}
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-card/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-3 text-xs font-medium outline-none transition-colors focus-visible:bg-muted ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`
              }
            >
              <Icon className="size-5" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
