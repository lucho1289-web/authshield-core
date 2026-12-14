import { Router } from 'express';
import { register, login, getProfile } from '../controllers/user.controller';
import { validateBody } from '../middlewares/validate.middleware';
import { authenticateToken } from '../middlewares/auth.middleware';
import { registerSchema, loginSchema } from '../schemas/user.schema';
import { checkRole } from '../middlewares/role.middleware';
import {ROLES} from '../config/roles' ;
const router = Router();

// Endpoint protegido para administradores
router.get('/admin/dashboard', authenticateToken, checkRole([ROLES.admin]), (req, res) => {
  res.json({ message: 'Bienvenido al panel de administración' });
});

// Endpoint de perfil propio
router.get('/me', authenticateToken, getProfile);

// Endpoints públicos de autenticación
router.post('/register', validateBody(registerSchema), register);
router.post('/login', validateBody(loginSchema), login);

export default router;