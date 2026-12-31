import { pool } from '../config/database'; 
import { Appointment, CreateAppointmentDTO } from '../types/appointment.types';

export const createAppointment = async (data: CreateAppointmentDTO): Promise<Appointment> => {
  const query = `
    INSERT INTO appointments (user_id,barber_id,service_id, start_time, end_time)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *;
  `;


  const values = [
    data.user_id,
    data.barber_id , 
    data.service_id,
    data.start_time,
    data.end_time   
  ];
  const result= await pool.query(query,values);
  return(result.rows[0]);
}

export const getAppointmentsByUser=async(user_id:number):Promise<Appointment[]>=>{
  const query= 'SELECT * FROM appointments WHERE user_id=$1 ORDER BY start_time'
  const result= await pool.query(query,[user_id]);
  return(result.rows)
}

export const getAppointments=async():Promise<Appointment[]>=>{
  const query= 'SELECT * FROM appointments ORDER BY start_time'
  const result= await pool.query(query);
  return(result.rows)
}

export const getAppointmentById=async(id:number):Promise<Appointment|null>=>{
  const query= 'SELECT * FROM appointments WHERE id=$1  '
  const result= await pool.query(query,[id]);
  return(result.rows[0]||null)
}

export const updateAppointmentStatus=async(id:number,status:Appointment['status']):Promise<Appointment|null>=>{
  const query= 'UPDATE appointments SET status=$1 WHERE id=$2 RETURNING *'
  const result= await pool.query(query,[status,id]);
  return(result.rows[0]||null)
}
