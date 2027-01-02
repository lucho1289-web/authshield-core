import { Router } from 'express';
import { authenticateToken } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { appointmentSchema } from '../schemas/appointment.schema';
import { createAppointmentController, getMyAppointmentsController } from '../controllers/appointment.controller';

const router = Router();

// Reservar un turno: cualquier usuario logueado
router.post('/', authenticateToken, validateBody(appointmentSchema), createAppointmentController);

// Ver mis turnos: cada usuario ve solo los suyos
router.get('/mine', authenticateToken, getMyAppointmentsController);

export default router;
