import { Router } from 'express';
import { serviceSchema } from '../schemas/service.schema';
import { validateBody } from '../middlewares/validate.middleware'; // Confirmá que el nombre del middleware coincida con el tuyo
import {
  createServiceController,
  getServicesController,
  getServiceByIdController,
  updateServiceController,
  deleteServiceController,
  reactivateServiceController,
  getInactiveServicesController 
} from '../controllers/service.controller';
import { authenticateToken } from '../middlewares/auth.middleware'; // Ajustá la ruta según la ubicación de tu middleware
import { checkRole } from '../middlewares/role.middleware'; // Verificá que checkRole también esté importado

const router = Router();

// Ruta POST para crear un servicio
router.post('/', validateBody(serviceSchema), createServiceController);
router.get(
  '/inactive',
  authenticateToken,
  checkRole([1]),
  getInactiveServicesController
);
router.get('/',getServicesController);
router.get('/:id',getServiceByIdController);
router.put('/:id', validateBody(serviceSchema), updateServiceController);
router.delete('/:id', deleteServiceController);
router.patch(
  '/:id/reactivate',
  authenticateToken,
  checkRole([1]),
  reactivateServiceController
);

export default router;