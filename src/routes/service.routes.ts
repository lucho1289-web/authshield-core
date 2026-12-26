import { Router } from 'express';
import { serviceSchema } from '../schemas/service.schema';
import { validateBody,
        validateParams
} from '../middlewares/validate.middleware'; // Confirmá que el nombre del middleware coincida con el tuyo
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
import {ROLES} from '../config/roles' ;
const router = Router();
import {paramsschema} from '../schemas/params.schema';
// Ruta POST para crear un servicio
router.post('/', authenticateToken,checkRole([ROLES.admin]),validateBody(serviceSchema), createServiceController);
router.get(
  '/inactive',
  authenticateToken,
  checkRole([ROLES.admin]),
  getInactiveServicesController
);
router.get('/',getServicesController);
router.get('/:id',validateParams(paramsschema),getServiceByIdController);
router.put(
  '/:id',
  authenticateToken,
  checkRole([ROLES.admin]),
  validateParams(paramsschema),
  validateBody(serviceSchema),
  updateServiceController
);
router.delete(
  '/:id',
  authenticateToken,
  checkRole([ROLES.admin]),
  validateParams(paramsschema),
  deleteServiceController
);
router.patch(
  '/:id/reactivate',
  authenticateToken,
  checkRole([ROLES.admin]),
  validateParams(paramsschema),
  reactivateServiceController
);

export default router;