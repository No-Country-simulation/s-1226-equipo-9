import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NutritionPlan } from '@/types/api';
import {
  nutritionPlanSchema,
  type NutritionPlanFormValues,
} from '../schemas/nutrition.schema';
import type { NutritionPlanPayload } from '../types/nutrition.types';

const DEFAULT_FEEDING_TIMES = ['08:00', '20:00'];

/** Horarios sin repetir y en orden; suma `newTime` si tiene valor. */
const mergeTimes = (times: string[], newTime = ''): string[] =>
  [...new Set(newTime ? [...times, newTime] : times)].sort();

const toFormValues = (plan: NutritionPlan | null): NutritionPlanFormValues => ({
  dietType: plan?.dietType ?? 'BALANCED',
  foodDescription: plan?.foodDescription ?? '',
  portionGrams: plan?.portionGrams ? String(plan.portionGrams) : '',
  feedingTimes: mergeTimes(plan?.feedingTimes ?? DEFAULT_FEEDING_TIMES),
  newTime: '',
  reminderActive: plan?.reminderActive ?? true,
});

const toPayload = ({
  portionGrams,
  feedingTimes,
  newTime,
  ...values
}: NutritionPlanFormValues): NutritionPlanPayload => ({
  ...values,
  portionGrams: portionGrams ? Number(portionGrams) : null,
  // Si eligió una hora y guardó sin pulsar «Añadir», no se pierde.
  feedingTimes: mergeTimes(feedingTimes, newTime),
});

export function useNutritionPlanForm(
  plan: NutritionPlan | null,
  onSubmit: (payload: NutritionPlanPayload) => Promise<void>,
) {
  const form = useForm<NutritionPlanFormValues>({
    resolver: zodResolver(nutritionPlanSchema),
    mode: 'onTouched',
    defaultValues: toFormValues(plan),
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(toPayload(values));
    } catch (error) {
      form.setError('root', {
        message:
          error instanceof Error
            ? error.message
            : 'No se pudo guardar el plan nutricional',
      });
    }
  });

  const setTimes = (times: string[]) =>
    form.setValue('feedingTimes', times, { shouldValidate: true });

  const addTime = () => {
    const newTime = form.getValues('newTime');
    if (!newTime) return;
    form.setValue('newTime', '');
    setTimes(mergeTimes(form.getValues('feedingTimes'), newTime));
  };

  const removeTime = (time: string) =>
    setTimes(form.getValues('feedingTimes').filter((item) => item !== time));

  return { form, submit, addTime, removeTime };
}
