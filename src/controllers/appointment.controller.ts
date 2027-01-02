import { Request, Response, NextFunction } from 'express';
import {
  createAppointment,
  getMyAppointments
} from '../services/appointment.service';


export const createAppointmentController= async(
    req:Request,
    res:Response,
    next:NextFunction
)=>{
    try {
        const data= await createAppointment((req as any).user.public_id,
        req.body.barber_id,
        req.body.service_id,
        new Date(req.body.start_time))
        res.status(201).json(data);

    } catch (error) {
        next(error);
        
    }


}

export const getMyAppointmentsController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const data = await getMyAppointments((req as any).user.public_id);
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};
