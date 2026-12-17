import { z } from 'zod';

const petSpecies = z.enum(['Perro', 'Gato', 'Otro']);

export const createPetSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio'),
  species: petSpecies,
  breed: z.string().trim().optional(),
  age: z.number().int().nonnegative().optional(),
  birthDate: z.coerce.date().optional(),
  weight: z.number().positive('El peso debe ser mayor a cero'),
  photoUrl: z.string().url().optional(),
}).refine(
  (data) => data.age !== undefined || data.birthDate !== undefined,
  {
    message: 'Debe indicar la edad o la fecha de nacimiento',
    path: ['age'],
  },
);

export const updatePetSchema = z.object({
  name: z.string().trim().min(1).optional(),
  species: petSpecies.optional(),
  breed: z.string().trim().optional(),
  age: z.number().int().nonnegative().nullable().optional(),
  birthDate: z.coerce.date().nullable().optional(),
  weight: z.number().positive().optional(),
  photoUrl: z.string().url().nullable().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Debe enviar al menos un campo para actualizar' },
);
