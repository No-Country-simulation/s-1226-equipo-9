import { z } from "zod";

export const professionalSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(100, "El nombre no puede superar los 100 caracteres"),
  type: z.enum(["VETERINARIAN", "CLINIC"], {
    message: "Selecciona el tipo de profesional",
  }),
  phone: z
    .string()
    .trim()
    .min(1, "El teléfono es obligatorio")
    .max(30, "El teléfono no puede superar los 30 caracteres")
    .regex(
      /^\+?[0-9 ()-]+$/,
      "Ingresa un teléfono válido (números, espacios, paréntesis o guiones, con + solo al inicio)"
    )
    .regex(/\d/, "El teléfono debe contener números"),
  address: z
    .string()
    .trim()
    .min(1, "La dirección es obligatoria")
    .max(200, "La dirección no puede superar los 200 caracteres"),
  email: z
    .string()
    .trim()
    .email("Ingresa un correo electrónico válido")
    .or(z.literal("")),
  website: z
    .string()
    .trim()
    .url("Ingresa una URL válida, por ejemplo https://clinica.com")
    .regex(/^https?:\/\//i, "La URL debe comenzar con http:// o https://")
    .or(z.literal("")),
  notes: z
    .string()
    .trim()
    .max(500, "Las notas no pueden superar los 500 caracteres"),
});

export type ProfessionalFormValues = z.infer<typeof professionalSchema>;
