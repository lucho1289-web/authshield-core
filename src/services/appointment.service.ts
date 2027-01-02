import { AppError } from '../errors/app.error';
import { Appointment } from '../types/appointment.types';
import * as serviceRepository from '../repositories/service.repository';
import * as appointmentRepository from '../repositories/appointment.repository';
import * as userRepository from '../repositories/user.repository';
import { ROLES } from '../config/roles';

export const createAppointment = async (public_id: string, barber_id: number, service_id: number, start_time: Date): Promise<Appointment> => {
    if (start_time.getTime() <= Date.now() + 600000) {

        throw new AppError('El turno se reserva con al menos 10 minutos de anticipación', 400);
    }
    const service = await serviceRepository.getServiceById(service_id);

    if (!service) {

        throw new AppError('Servicio no encontrado', 404);
    }

    const barber = await userRepository.getUserById(barber_id);

    if (!barber || barber.role_id !== ROLES.admin) {

        throw new AppError('Barbero no encontrado', 404);
    }

    const user = await userRepository.getUserByPublicId(public_id);

    if (!user) {
        throw new AppError('Id no encontrado del usuario', 404);
    }

    const end_time = new Date(start_time.getTime() + service.duration_minutes * 60 * 1000);

    try {



        return await appointmentRepository.createAppointment({
            user_id: user.intern_id,
            barber_id: barber_id,
            service_id: service_id,
            start_time: start_time,
            end_time: end_time
        });

    } catch (error: any) {
        if (error.code === '23P01') {
            throw new AppError('Turno ya reservado', 409);
        }
        throw error;
    }

}
export const getMyAppointments = async (public_id: string): Promise<Appointment[]> => {

    // paso 1: el const user y su if
    const user = await userRepository.getUserByPublicId(public_id);
    if (!user) {
        throw new AppError('Usuario no encontrado', 404);

    }

    // paso 2: el return await
    return await appointmentRepository.getAppointmentsByUser(user.intern_id)
};