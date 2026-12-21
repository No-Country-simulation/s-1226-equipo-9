import { z } from 'zod';

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const dietTypeSchema = z.enum([
  'BALANCED',
  'SOFT',
  'LOW_CARB',
  'SUPPLEMENT',
  'OTHER',
]);

export const createNutritionPlanSchema = z.object({
  dietType: dietTypeSchema,
  foodDescription: z.string().trim().min(1).max(500),
  portionGrams: z
    .union([z.number().int().positive(), z.null()])
    .optional()
    .transform((v) => (v === undefined ? null : v)),
  feedingTimes: z
    .array(z.string().regex(TIME_REGEX, 'Formato de hora inválido (HH:mm)'))
    .min(1, 'Debe incluir al menos un horario de alimentación'),
  reminderActive: z.boolean(),
});

export const updateNutritionPlanSchema = z
  .object({
    dietType: dietTypeSchema.optional(),
    foodDescription: z.string().trim().min(1).max(500).optional(),
    portionGrams: z
      .union([z.number().int().positive(), z.null()])
      .optional(),
    feedingTimes: z
      .array(z.string().regex(TIME_REGEX, 'Formato de hora inválido (HH:mm)'))
      .min(1, 'Debe incluir al menos un horario de alimentación')
      .optional(),
    reminderActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo para actualizar',
  });

export type UpdateNutritionPlanInput = z.infer<typeof updateNutritionPlanSchema>;
export type CreateNutritionPlanInput = z.infer<typeof createNutritionPlanSchema>;
export type DietType = z.infer<typeof dietTypeSchema>;