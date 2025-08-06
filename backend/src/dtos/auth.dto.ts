/**
 * Node modules
 */
import { Permissions } from '@/enums/role.enum';
import { z } from 'zod';

export const emailSchema = z
  .string()
  .trim()
  .email('Invalid email address')
  .max(255);

export const passportSchema = z.string().trim().min(4);

export const roleSchema = z.enum(
  Object.values(Permissions) as [string, ...string[]],
);

export const registerSchema = z.object({
  email: emailSchema,
  password: passportSchema,
  role: roleSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: passportSchema,
});

export const updateUserSchema = z.object({
  username: z.string().min(3).max(30).optional(),
  phoneNumber: z
    .string()
    .regex(/^\d{9,15}$/, 'Invalid phone number format')
    .optional(),
});
