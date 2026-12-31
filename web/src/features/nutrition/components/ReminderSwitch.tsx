import { Switch } from '@/components/ui';
import { useToastStore } from '@/store/toastStore';
import type { NutritionPlan } from '@/types/api';
import { useUpdateNutritionPlan } from '../hooks/useNutritionPlans';

/** Cambia el recordatorio desde la tarjeta, sin abrir el formulario. */
export function ReminderSwitch({ plan }: { plan: NutritionPlan }) {
  // Una mutación por tarjeta: cambiar un plan no bloquea los demás.
  const { mutate, isPending, variables } = useUpdateNutritionPlan(plan.petId);
  const showToast = useToastStore((state) => state.showToast);

  // Mientras se guarda se muestra el valor elegido; si falla, vuelve atrás.
  const isActive =
    (isPending ? variables.payload.reminderActive : undefined) ??
    plan.reminderActive;

  const handleChange = (reminderActive: boolean) =>
    mutate(
      { planId: plan.id, payload: { reminderActive } },
      { onError: ({ message }) => showToast(message, 'error') },
    );

  return (
    <Switch
      label={isActive ? 'Recordatorio activo' : 'Recordatorio desactivado'}
      aria-label={`Recordatorio de ${plan.foodDescription}`}
      checked={isActive}
      disabled={isPending}
      onChange={(event) => handleChange(event.target.checked)}
      data-testid="nutrition-reminder-switch"
      className="mt-auto border-t border-border pt-3 text-muted-foreground"
    />
  );
}
