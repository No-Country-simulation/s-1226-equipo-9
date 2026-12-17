import { z } from 'zod';

export const PET_SPECIES_OPTIONS = ['Perro', 'Gato', 'Otro'] as const;

export const petFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre de la mascota es obligatorio')
    .max(50, 'El nombre no puede superar los 50 caracteres'),
  species: z.enum(PET_SPECIES_OPTIONS, {
    message: 'Selecciona una especie válida',
  }),
  breed: z
    .string()
    .trim()
    .min(1, 'La raza es obligatoria (o escribe Mestizo)')
    .max(60, 'La raza no puede superar los 60 caracteres'),
  ageInMonths: z.coerce
    .number({ message: 'Ingresa la edad en meses' })
    .int('La edad debe ser un número entero de meses')
    .min(0, 'La edad no puede ser negativa')
    .max(360, 'La edad máxima permitida es 360 meses'),
  weight: z.coerce
    .number({ message: 'Ingresa el peso en kilogramos' })
    .positive('El peso debe ser mayor a 0 kg')
    .max(150, 'El peso no puede superar los 150 kg'),
  photoUrl: z
    .string()
    .trim()
    .url('Ingresa una URL de imagen válida')
    .optional()
    .or(z.literal('')),
});

export type PetFormValues = z.infer<typeof petFormSchema>;
