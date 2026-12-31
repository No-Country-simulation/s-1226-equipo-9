import type { DietType } from '@/types/api';

export const DIET_TYPE_LABELS: Record<DietType, string> = {
  BALANCED: 'Balanceada',
  SOFT: 'Blanda',
  LOW_CARB: 'Baja en carbohidratos',
  SUPPLEMENT: 'Suplementación',
  OTHER: 'Otra',
};
