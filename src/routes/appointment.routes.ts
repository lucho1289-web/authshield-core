import { Router } from 'express';
import { authenticateToken } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { appointmentSchema } from '../schemas/appointment.schema';
import { createAppointmentController } from '../controllers/appointment.controller';

const router = Router();

// Reservar un turno: cualquier usuario logueado
router.post('/', authenticateToken, validateBody(appointmentSchema), createAppointmentController);

export default router;
