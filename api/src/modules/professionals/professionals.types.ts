import type { z } from 'zod';

import type {
  createProfessionalSchema,
  updateProfessionalSchema,
} from './professionals.validation.js';

export type CreateProfessionalInput = z.infer<typeof createProfessionalSchema>;

export type UpdateProfessionalInput = z.infer<typeof updateProfessionalSchema>;
