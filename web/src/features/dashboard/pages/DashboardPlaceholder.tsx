import { Link } from 'react-router-dom';
import { Button } from '@/components/ui';
import { ROUTES } from '@/router/paths';
import { useAuthStore } from '@/store/authStore';

export function DashboardPlaceholder() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <div
      data-testid="dashboard-container"
      className="min-h-screen bg-background p-6 flex flex-col items-center justify-center gap-4 text-center"
    >
      <h1 className="text-2xl font-bold text-foreground">
        ¡Hola, {user?.name ?? "Usuario"}! 🐾
      </h1>
      <p className="text-sm text-muted-foreground">
        Sesión iniciada correctamente. Aquí irá el Dashboard y la gestión de
        mascotas.
      </p>
      <Button
        data-testid="navbar-logout-button"
        variant="outline"
        onClick={logout}
      >
        Cerrar sesión
      </Button>
      <Link
        to={ROUTES.professionals}
        className="text-sm font-medium text-primary hover:underline"
      >
        Ir a Profesionales
      </Link>
    </div>
  );
}
