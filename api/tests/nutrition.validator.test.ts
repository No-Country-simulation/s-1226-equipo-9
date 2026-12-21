import { describe, expect, it } from 'vitest';

import { createNutritionPlanSchema } from '../src/modules/nutrition/nutrition.validator';

describe('createNutritionPlanSchema', () => {
  const base = {
    dietType: 'LOW_CARB' as const,
    foodDescription: 'Croquetas + Omega 3',
    feedingTimes: ['08:00', '20:00'],
    reminderActive: true,
  };

  it('acepta un payload válido con portionGrams numérico', () => {
    const r = createNutritionPlanSchema.safeParse({ ...base, portionGrams: 180 });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.portionGrams).toBe(180);
  });

  it('acepta payload sin portionGrams y lo normaliza a null', () => {
    const r = createNutritionPlanSchema.safeParse(base);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.portionGrams).toBeNull();
  });

  it('acepta portionGrams: null explícito', () => {
    const r = createNutritionPlanSchema.safeParse({ ...base, portionGrams: null });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.portionGrams).toBeNull();
  });

  it('rechaza portionGrams <= 0', () => {
    expect(createNutritionPlanSchema.safeParse({ ...base, portionGrams: 0 }).success).toBe(false);
    expect(createNutritionPlanSchema.safeParse({ ...base, portionGrams: -5 }).success).toBe(false);
  });

  it('rechaza portionGrams decimal', () => {
    expect(createNutritionPlanSchema.safeParse({ ...base, portionGrams: 12.5 }).success).toBe(false);
  });

  it('rechaza dietType inválido', () => {
    expect(
      createNutritionPlanSchema.safeParse({ ...base, dietType: 'INVALID' }).success
    ).toBe(false);
  });

  it('rechaza feedingTimes vacío', () => {
    expect(
      createNutritionPlanSchema.safeParse({ ...base, feedingTimes: [] }).success
    ).toBe(false);
  });

  it('rechaza horas con formato inválido', () => {
    expect(
      createNutritionPlanSchema.safeParse({ ...base, feedingTimes: ['25:00'] }).success
    ).toBe(false);
    expect(
      createNutritionPlanSchema.safeParse({ ...base, feedingTimes: ['8:00'] }).success
    ).toBe(false);
  });

  it('rechaza foodDescription vacío', () => {
    expect(
      createNutritionPlanSchema.safeParse({ ...base, foodDescription: '   ' }).success
    ).toBe(false);
  });

  it('rechaza reminderActive no booleano', () => {
    expect(
      createNutritionPlanSchema.safeParse({ ...base, reminderActive: 'true' }).success
    ).toBe(false);
  });
});