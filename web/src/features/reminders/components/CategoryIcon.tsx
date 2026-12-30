import type { CareEventCategory } from '@/types/api';
import { CARE_EVENT_CATEGORIES } from '../constants/careEvent.constants';

export function CategoryIcon({ category }: { category: CareEventCategory }) {
  const { icon: Icon, tone } = CARE_EVENT_CATEGORIES[category];
  return (
    <span
      className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${tone}`}
    >
      <Icon className="size-4.5" aria-hidden="true" />
    </span>
  );
}
