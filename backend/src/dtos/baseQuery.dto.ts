/**
 * Node modules
 */
import { config } from '@/config';
import { z } from 'zod';

export const baseQuerySchema = z.object({
  limit: z
    .string()
    .optional()
    .transform((val) => parseInt(val || String(config.defaultResLimit)))
    .refine((val) => !isNaN(val) && val > 0 && val <= 100, {
      message: 'Limit must be a number between 1 and 100',
    }),

  offset: z
    .string()
    .optional()
    .transform((val) => parseInt(val || String(config.defaultResOffset))) // default là 0 nếu không có
    .refine((val) => !isNaN(val) && val >= 0, {
      message: 'Offset must be a number >= 0',
    }),
});
