import { describe, expect, it } from 'vitest';

import {
  createHealthRecordSchema,
  listHealthRecordsQuerySchema,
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

  it('acepta attachmentUrl null u omitido en creación', () => {
    expect(
      createHealthRecordSchema.safeParse({
        ...baseVaccine,
        attachmentUrl: null,
      }).success
    ).toBe(true);
    expect(createHealthRecordSchema.safeParse(baseVaccine).success).toBe(true);
  });

  it.each([
    'https://res.cloudinary.com/demo/image/upload/cartilla.png',
    '/uploads/health-records/victima.pdf',
    'http://example.com/archivo.pdf',
    'file:///etc/passwd',
    'javascript:alert(1)',
    '../../.env',
  ])('rechaza attachmentUrl enviado por el cliente: %s', (attachmentUrl) => {
    expect(
      createHealthRecordSchema.safeParse({ ...baseVaccine, attachmentUrl })
        .success
    ).toBe(false);
  });
});

describe('listHealthRecordsQuerySchema', () => {
  it('acepta consulta vacía y el filtro type existente', () => {
    expect(listHealthRecordsQuerySchema.safeParse({}).success).toBe(true);
    expect(
      listHealthRecordsQuerySchema.safeParse({ type: 'VACCINE' }).success
    ).toBe(true);
  });

  it('acepta filtros de fecha individuales y combinados', () => {
    expect(
      listHealthRecordsQuerySchema.safeParse({
        type: 'DEWORMING',
        from: '2026-01-01',
        to: '2026-12-31',
        nextDueFrom: '2026-02-01',
        nextDueTo: '2026-02-28',
      }).success
    ).toBe(true);
    expect(
      listHealthRecordsQuerySchema.safeParse({ from: '2026-01-01' }).success
    ).toBe(true);
    expect(
      listHealthRecordsQuerySchema.safeParse({ nextDueTo: '2026-12-31' })
        .success
    ).toBe(true);
  });

  it('rechaza fechas con formato inválido o inexistentes', () => {
    for (const value of ['2026-2-1', '01/02/2026', '2026-02-31', '2026-13-01']) {
      expect(
        listHealthRecordsQuerySchema.safeParse({ from: value }).success
      ).toBe(false);
      expect(
        listHealthRecordsQuerySchema.safeParse({ nextDueTo: value }).success
      ).toBe(false);
    }
  });

  it('rechaza rangos de aplicación invertidos', () => {
    const result = listHealthRecordsQuerySchema.safeParse({
      from: '2026-12-31',
      to: '2026-01-01',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['to']);
    }
  });

  it('rechaza rangos de vencimiento invertidos', () => {
    const result = listHealthRecordsQuerySchema.safeParse({
      nextDueFrom: '2026-12-31',
      nextDueTo: '2026-01-01',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['nextDueTo']);
    }
  });

  it('rechaza type inválido', () => {
    expect(
      listHealthRecordsQuerySchema.safeParse({ type: 'OTHER' }).success
    ).toBe(false);
  });

  it('ignora parámetros desconocidos para mantener compatibilidad', () => {
    expect(
      listHealthRecordsQuerySchema.safeParse({ foo: 'bar' }).success
    ).toBe(true);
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

  it('conserva attachmentUrl como undefined al omitirlo en PUT', () => {
    const r = updateHealthRecordSchema.safeParse({ title: 'Solo título' });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.attachmentUrl).toBeUndefined();
    }
  });

  it('rechaza rutas internas /uploads/ en PUT', () => {
    expect(
      updateHealthRecordSchema.safeParse({
        attachmentUrl: '/uploads/health-records/victima.pdf',
      }).success
    ).toBe(false);
  });

  it('acepta attachmentUrl null para eliminar el adjunto en PUT', () => {
    expect(
      updateHealthRecordSchema.safeParse({ attachmentUrl: null }).success
    ).toBe(true);
  });
});