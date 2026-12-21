import { z } from 'zod';

export const petFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre de la mascota es obligatorio")
    .max(50, "El nombre no debe exceder 50 caracteres"),
  species: z.enum(["Perro", "Gato", "Otro"], {
    message: "Selecciona una especie válida",
  }),
  breed: z
    .string()
    .trim()
    .min(1, "La raza es obligatoria")
    .max(60, "La raza no debe exceder 60 caracteres"),
  ageInMonths: z.coerce
    .number({ message: "Ingresa una edad válida en meses" })
    .int("La edad debe ser un número entero en meses")
    .min(0, "La edad no puede ser negativa")
    .max(360, "Ingresa una edad válida (máx. 360 meses)"),
  weight: z.coerce
    .number({ message: "Ingresa un peso válido" })
    .positive("El peso debe ser mayor a 0 kg")
    .max(200, "Ingresa un peso realista (máx. 200 kg)"),
  photoUrl: z.string().nullable().optional(),
});

export type PetFormValues = z.infer<typeof petFormSchema>;
