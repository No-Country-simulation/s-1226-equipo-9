import { z } from 'zod';

import { CONDITION_STATUSES } from './pets.types.js';

const petSpecies = z.enum(['Perro', 'Gato', 'Otro']);

const MAX_HEALTH_LIST_ITEMS = 50;
const MAX_HEALTH_NAME_LENGTH = 100;
const MAX_HEALTH_NOTES_LENGTH = 500;

const requiredHealthText = (label: string, maxLength: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} es obligatorio`)
    .max(maxLength, `${label} no debe exceder ${maxLength} caracteres`);

const optionalHealthText = (label: string, maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength, `${label} no debe exceder ${maxLength} caracteres`)
    .optional();

const diagnosedAtSchema = z
  .string()
  .trim()
  .regex(
    /^\d{4}-(0[1-9]|1[0-2])$/,
    'La fecha de diagnóstico debe tener formato YYYY-MM'
  );

const conditionStatusSchema = z.enum(CONDITION_STATUSES, {
  message: 'El estado debe ser ACTIVE, CONTROLLED o RESOLVED',
});

const healthConditionSchema = z.object({
  name: requiredHealthText('El nombre de la condición', MAX_HEALTH_NAME_LENGTH),
  diagnosedAt: diagnosedAtSchema.optional(),
  status: conditionStatusSchema.default('ACTIVE'),
  notes: optionalHealthText('Las observaciones', MAX_HEALTH_NOTES_LENGTH),
});

const allergySchema = requiredHealthText('La alergia', MAX_HEALTH_NAME_LENGTH);

const currentMedicationSchema = z.object({
  name: requiredHealthText('El nombre del medicamento', MAX_HEALTH_NAME_LENGTH),
  instructions: optionalHealthText(
    'Las indicaciones del medicamento',
    MAX_HEALTH_NOTES_LENGTH
  ),
});

const conditionsSchema = z
  .array(healthConditionSchema)
  .max(
    MAX_HEALTH_LIST_ITEMS,
    `Se permiten hasta ${MAX_HEALTH_LIST_ITEMS} condiciones`
  );

const allergiesSchema = z
  .array(allergySchema)
  .max(
    MAX_HEALTH_LIST_ITEMS,
    `Se permiten hasta ${MAX_HEALTH_LIST_ITEMS} alergias`
  );

const currentMedicationsSchema = z
  .array(currentMedicationSchema)
  .max(
    MAX_HEALTH_LIST_ITEMS,
    `Se permiten hasta ${MAX_HEALTH_LIST_ITEMS} medicamentos`
  );

const healthBackgroundCreateSchema = z.object({
  conditions: conditionsSchema.default([]),
  allergies: allergiesSchema.default([]),
  currentMedications: currentMedicationsSchema.default([]),
});

const healthBackgroundUpdateSchema = z.object({
  conditions: conditionsSchema,
  allergies: allergiesSchema,
  currentMedications: currentMedicationsSchema,
});

export const createPetSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio'),
  species: petSpecies,
  breed: z.string().trim().min(1, 'La raza es obligatoria'),
  ageInMonths: z
    .number()
    .int('La edad debe expresarse en meses enteros')
    .nonnegative('La edad no puede ser negativa'),
  weight: z.number().positive('El peso debe ser mayor a cero'),
  photoUrl: z.string().url().nullable().optional(),
  healthBackground: healthBackgroundCreateSchema.optional(),
});

export const updatePetSchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    species: petSpecies.optional(),
    breed: z.string().trim().min(1).optional(),
    ageInMonths: z
      .number()
      .int('La edad debe expresarse en meses enteros')
      .nonnegative('La edad no puede ser negativa')
      .optional(),
    weight: z.number().positive().optional(),
    photoUrl: z.string().url().nullable().optional(),
    healthBackground: healthBackgroundUpdateSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo para actualizar',
  });
