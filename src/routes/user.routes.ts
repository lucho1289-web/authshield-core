import { Router } from 'express';
import { register, login,getProfile } from '../controllers/user.controller'; // Importamos la nueva función
import {validateBody} from '../middlewares/validate.middleware';
import {authenticateToken} from '../middlewares/auth.middleware';
import {registerSchema,loginSchema} from '../schemas/user.schema';
import { checkRole } from '../middlewares/role.middleware';
const router = Router();
router.get('/admin/dashboard', authenticateToken, checkRole([1]), (req, res) => {
  res.json({ message: 'Bienvenido al panel de administración' });
});
router.get('/me',authenticateToken,getProfile);
router.post('/register',validateBody(registerSchema), register);
router.post('/login',validateBody(loginSchema), login); // Conectamos la URL con el controlador mediante POST

export default router;