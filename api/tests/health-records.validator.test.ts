import { describe, expect, it } from 'vitest';

import {
  createHealthRecordSchema,
  updateHealthRecordSchema,
} from '../src/modules/health-records/health-records.validator';

const baseVaccine = {
  type: 'VACCINE' as const,
  title: 'Vacuna Séxtuple',
  appliedDate: '2026-12-21',
};

describe('createHealthRecordSchema', () => {
  it('acepta VACCINE con visitReason omitido', () => {
    expect(createHealthRecordSchema.safeParse(baseVaccine).success).toBe(true);
  });

  it('acepta VACCINE con visitReason null explícito', () => {
    expect(
      createHealthRecordSchema.safeParse({ ...baseVaccine, visitReason: null }).success
    ).toBe(true);
  });

  it('acepta DEWORMING con dosage', () => {
    const r = createHealthRecordSchema.safeParse({
      type: 'DEWORMING',
      title: 'Drontal Plus',
      dosage: '1 comprimido / 10 kg',
      appliedDate: '2026-12-21',
    });
    expect(r.success).toBe(true);
  });

  it('exige visitReason cuando type es VET_VISIT', () => {
    expect(
      createHealthRecordSchema.safeParse({
        type: 'VET_VISIT',
        title: 'Revisión anual',
        appliedDate: '2026-12-21',
      }).success
    ).toBe(false);

    expect(
      createHealthRecordSchema.safeParse({
        type: 'VET_VISIT',
        title: 'Revisión anual',
        visitReason: 'GENERAL',
        appliedDate: '2026-12-21',
      }).success
    ).toBe(true);
  });

  it('rechaza visitReason no nulo en VACCINE o DEWORMING', () => {
    expect(
      createHealthRecordSchema.safeParse({
        ...baseVaccine,
        visitReason: 'GENERAL',
      }).success
    ).toBe(false);
  });

  it('rechaza fecha inválida', () => {
    expect(
      createHealthRecordSchema.safeParse({ ...baseVaccine, appliedDate: '21/12/2026' }).success
    ).toBe(false);
  });

  it('rechaza título vacío', () => {
    expect(
      createHealthRecordSchema.safeParse({ ...baseVaccine, title: '   ' }).success
    ).toBe(false);
  });
});

describe('updateHealthRecordSchema', () => {
  it('acepta actualización parcial', () => {
    expect(updateHealthRecordSchema.safeParse({ title: 'Nuevo título' }).success).toBe(true);
  });

  it('rechaza body vacío', () => {
    expect(updateHealthRecordSchema.safeParse({}).success).toBe(false);
  });

  it('acepta nextDueDate null explícito', () => {
    const r = updateHealthRecordSchema.safeParse({ nextDueDate: null });
    expect(r.success).toBe(true);
  });
});