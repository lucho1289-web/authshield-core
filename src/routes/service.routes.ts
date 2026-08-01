import { Router } from 'express';
import { serviceSchema } from '../schemas/service.schema';
import { validateBody } from '../middlewares/validate.middleware'; // Confirmá que el nombre del middleware coincida con el tuyo
import {createServiceController,getServicesController,getServiceByIdController,updateServiceController,deleteServiceController} from '../controllers/service.controller';
const router = Router();

// Ruta POST para crear un servicio
router.post('/', validateBody(serviceSchema), createServiceController);
router.get('/',getServicesController);
router.get('/:id',getServiceByIdController);
router.put('/:id', validateBody(serviceSchema), updateServiceController);
router.delete('/:id', deleteServiceController);
export default router;