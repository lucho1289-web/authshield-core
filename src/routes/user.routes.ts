import { Router } from 'express';
import { register, login } from '../controllers/user.controller'; // Importamos la nueva función
import {validateBody} from '../middlewares/validate.middleware';
import {registerSchema,loginSchema} from '../schemas/user.schema'
const router = Router();
router.post('/register',validateBody(registerSchema), register);
router.post('/login',validateBody(loginSchema), login); // Conectamos la URL con el controlador mediante POST

export default router;