import { z } from 'zod';

const petSpecies = z.enum(['Perro', 'Gato', 'Otro']);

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
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo para actualizar',
  });
