import {z} from 'zod';

export const paramsschema= z.object({

id:
z.coerce.number()
.int('El id debe ser un número entero')
.positive('El id debe ser positivo')
.max(2147483647,'El id no es válido'),
})