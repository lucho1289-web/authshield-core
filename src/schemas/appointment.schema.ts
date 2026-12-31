import { z } from 'zod';

export const appointmentSchema=z.object({
    barber_id: z
        .number({error:'el id de barbero es requerido'})
        .int('El id de barbero debe ser un número entero')
        .positive('El id de barbero debe ser positivo')
        .max(2147483647,'El id de barbero no es válido'),

    service_id:z
        .number({error:'el id del servicio es requerido'})
        .int('El id de servicio debe ser un número entero')
        .positive('El id de servicio debe ser positivo')
        .max(2147483647,'El id de servicio no es válido'),

    start_time:z
        .iso.datetime({offset:true,error:'El horario es requerido y debe tener fecha, hora y zona'}),
})