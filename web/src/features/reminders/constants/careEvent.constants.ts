import {
  CalendarClock,
  Pill,
  Stethoscope,
  Syringe,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';
import type { CareEventCategory } from '@/types/api';

interface CareEventCategoryStyle {
  label: string;
  icon: LucideIcon;
  /** Fondo suave y color del ícono. */
  tone: string;
}

export const CARE_EVENT_CATEGORIES: Record<
  CareEventCategory,
  CareEventCategoryStyle
> = {
  APPOINTMENT: {
    label: 'Turno',
    icon: CalendarClock,
    tone: 'bg-primary-soft text-accent-foreground',
  },
  VACCINE: {
    label: 'Vacuna',
    icon: Syringe,
    tone: 'bg-alert-soft text-alert-foreground',
  },
  DEWORMING: {
    label: 'Desparasitación',
    icon: Pill,
    tone: 'bg-brand-pending-soft text-destructive',
  },
  VET_FOLLOW_UP: {
    label: 'Control',
    icon: Stethoscope,
    tone: 'bg-secondary text-secondary-foreground',
  },
  NUTRITION: {
    label: 'Comida',
    icon: UtensilsCrossed,
    tone: 'bg-secondary text-secondary-foreground',
  },
};

/** Las comidas se repiten a diario: marcarlas en el mes taparía el resto. */
export const MARKED_CATEGORIES = [
  'APPOINTMENT',
  'VACCINE',
  'DEWORMING',
  'VET_FOLLOW_UP',
] as const satisfies readonly CareEventCategory[];
