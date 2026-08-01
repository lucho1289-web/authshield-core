import { z } from 'zod';

// 1. Molde para el Registro
export const registerSchema = z.object({
  user_name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'La contraseña debe tener mínimo 8 caracteres'),
});

// 2. Molde para el Login
export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string({ required_error: 'La contraseña es requerida' }),
});
