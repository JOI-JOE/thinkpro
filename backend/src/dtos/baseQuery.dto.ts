/**
 * Node modules
 */
import { config } from '@/config';
import { z } from 'zod';

export const baseQuerySchema = z.object({
  limit: z
    .string()
    .optional()
    .transform((val) => parseInt(val || '10')) // Default to 10 for pagination
    .refine((val) => !isNaN(val) && val > 0 && val <= 100, {
      message: 'Limit must be a number between 1 and 100',
    }),

  offset: z
    .string()
    .optional()
    .transform((val) => parseInt(val || '0')) // Default to 0
    .refine((val) => !isNaN(val) && val >= 0, {
      message: 'Offset must be a number >= 0',
    }),
});
