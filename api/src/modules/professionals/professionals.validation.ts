import { z } from 'zod';

export const professionalTypeSchema = z.enum(['VETERINARIAN', 'CLINIC']);

const phoneSchema = z
  .string()
  .trim()
  .min(1, 'El teléfono es obligatorio')
  .max(40)
  .regex(/^\+?[0-9 ()-]+$/, 'El formato del teléfono no es válido')
  .refine((value) => /\d/.test(value), {
    message: 'El teléfono debe contener números',
  });

const websiteSchema = z
  .string()
  .trim()
  .max(2048)
  .url('El sitio web no es válido')
  .refine(
    (value) => /^https?:\/\//i.test(value),
    'El sitio web debe utilizar HTTP o HTTPS'
  );

export const createProfessionalSchema = z
  .object({
    name: z.string().trim().min(1, 'El nombre es obligatorio').max(150),

    type: professionalTypeSchema,

    phone: phoneSchema,

    address: z.string().trim().min(1, 'La dirección es obligatoria').max(250),

    email: z
      .string()
      .trim()
      .max(254)
      .email('El correo electrónico no es válido')
      .nullable()
      .optional(),

    website: websiteSchema.nullable().optional(),

    notes: z.string().trim().max(1000).nullable().optional(),
  })
  .strict();

export const updateProfessionalSchema = createProfessionalSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo para actualizar',
  });
