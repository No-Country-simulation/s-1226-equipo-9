import { Clock, Pencil, Trash2 } from 'lucide-react';
import { Badge, CardAction } from '@/components/ui';
import type { NutritionPlan } from '@/types/api';
import { formatPortion } from '@/utils/formatters';
import { DIET_TYPE_LABELS } from '../constants/nutrition.constants';
import { ReminderSwitch } from './ReminderSwitch';

interface NutritionPlanCardProps {
  plan: NutritionPlan;
  onEdit: (plan: NutritionPlan) => void;
  onDelete: (plan: NutritionPlan) => void;
}

export function NutritionPlanCard({
  plan,
  onEdit,
  onDelete,
}: NutritionPlanCardProps) {
  return (
    <li
      data-testid="nutrition-plan-card"
      className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <Badge variant="primary">{DIET_TYPE_LABELS[plan.dietType]}</Badge>
        <div className="flex shrink-0">
          <CardAction
            label={`Editar plan: ${plan.foodDescription}`}
            icon={Pencil}
            className="hover:bg-muted hover:text-foreground"
            onClick={() => onEdit(plan)}
          />
          <CardAction
            label={`Eliminar plan: ${plan.foodDescription}`}
            icon={Trash2}
            className="hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onDelete(plan)}
          />
        </div>
      </div>

      <div className="text-sm wrap-anywhere">
        <p className="whitespace-pre-line">{plan.foodDescription}</p>
        {plan.portionGrams && (
          <p className="mt-1 text-muted-foreground">
            Porción: {formatPortion(plan.portionGrams)}
          </p>
        )}
      </div>

      <ul aria-label="Horarios de comida" className="flex flex-wrap gap-2">
        {plan.feedingTimes.map((time) => (
          <li
            key={time}
            className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-sm font-medium"
          >
            <Clock
              className="size-3.5 text-muted-foreground"
              aria-hidden="true"
            />
            {time}
          </li>
        ))}
      </ul>

      <ReminderSwitch plan={plan} />
    </li>
  );
}
