export interface Appointment{
    id:number;
    user_id:number;
    barber_id:number;
    service_id:number;
    start_time:Date;
    end_time:Date;
    status:'reserved'|'completed'|'no_show'|'cancelled';
    created_at:Date;
}

export interface CreateAppointmentDTO{
    user_id:number;
    barber_id:number;
    service_id:number;
    start_time:Date;
    end_time:Date;
}