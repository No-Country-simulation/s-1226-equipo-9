import { Cat, Dog, PawPrint } from 'lucide-react';
import type { Pet } from '@/types/api';

interface PetAvatarProps {
  /** Puede faltar si las mascotas aún no cargaron. */
  pet?: Pet;
}

/** Decorativo: el nombre siempre se muestra al lado. En celular se oculta por espacio. */
export function PetAvatar({ pet }: PetAvatarProps) {
  if (pet?.photoUrl) {
    return (
      <img
        src={pet.photoUrl}
        alt=""
        className="hidden size-14 shrink-0 rounded-full object-cover sm:block"
      />
    );
  }

  const SpeciesIcon =
    pet?.species === 'Perro' ? Dog : pet?.species === 'Gato' ? Cat : PawPrint;

  return (
    <span className="hidden size-14 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary sm:flex">
      <SpeciesIcon className="size-7" aria-hidden="true" />
    </span>
  );
}
