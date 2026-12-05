import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  DIRECT_URL: z.string().optional(),
  APP_ORIGIN: z.string().url().default('http://localhost:5173'),
  MFA_ENCRYPTION_KEY: z
    .string()
    .min(1, 'MFA_ENCRYPTION_KEY is required')
    .refine((val) => Buffer.from(val, 'base64').length === 32, {
      message: 'MFA_ENCRYPTION_KEY must be a base64-encoded 32-byte key',
    }),
  CSRF_SECRET: z.string().min(32, 'CSRF_SECRET must be at least 32 characters'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid backend environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === 'production';
