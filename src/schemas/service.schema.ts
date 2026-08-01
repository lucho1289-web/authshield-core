import { z } from 'zod';

// Molde para agregar un servicio 
export const serviceSchema = z.object({
  name: z
    .string({ required_error: 'El nombre del servicio es requerido' })
    .min(3, 'El nombre debe tener al menos 3 caracteres'),

  description: z.string().max(244).optional(),

  price: z
    .number({ required_error: 'El precio del servicio es requerido' })
    .positive('El precio debe ser positivo'),

  duration_minutes: z
    .number({ required_error: 'La duracion del servicio es requerida' })
    .int('La duración debe ser un número entero')
    .positive('La duracion debe ser positiva'),

  is_active: z.boolean().optional(),
});