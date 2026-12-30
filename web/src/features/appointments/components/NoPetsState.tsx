import { PawPrint } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/ui';
import { ROUTES } from '@/router/paths';

export function NoPetsState() {
  return (
    <EmptyState
      icon={<PawPrint className="size-6" />}
      title="Primero agrega una mascota"
      description="Los turnos veterinarios se asocian a una de tus mascotas."
      action={
        <Link
          to={ROUTES.pets}
          className="text-sm font-medium text-primary hover:underline"
        >
          Ir a Mascotas
        </Link>
      }
    />
  );
}
