import { z } from 'zod';

export const nutritionPlanSchema = z
  .object({
    dietType: z.enum(['BALANCED', 'SOFT', 'LOW_CARB', 'SUPPLEMENT', 'OTHER']),
    foodDescription: z
      .string()
      .trim()
      .min(1, 'Este campo es obligatorio')
      .max(500, 'No puede superar los 500 caracteres'),
    portionGrams: z
      .string()
      .trim()
      .regex(/^([1-9]\d{0,4})?$/, 'Ingresa gramos enteros, entre 1 y 99999'),
    feedingTimes: z.array(z.string()),
    /** Hora elegida que todavía no se agregó a la lista. */
    newTime: z.string(),
    reminderActive: z.boolean(),
  })
  .refine(({ feedingTimes, newTime }) => feedingTimes.length > 0 || newTime, {
    path: ['feedingTimes'],
    message: 'Agrega al menos un horario',
  });

export type NutritionPlanFormValues = z.infer<typeof nutritionPlanSchema>;
