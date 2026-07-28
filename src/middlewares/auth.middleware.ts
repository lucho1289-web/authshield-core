import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  // 1. ¿Mandó el token con la palabra "Bearer "?
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token no proporcionado' });
  }

  // 2. Extraemos el token puro
  const token = authHeader.split(' ')[1];

  try {
    // 3. Validamos la firma
    const verif = jwt.verify(token, process.env.JWT_SECRET || 'clave_secreta_de_emergencia');
    
    // 4. Guardamos los datos del usuario en req para que los use el controlador
    (req as any).user = verif;
    
    // 5. ¡Abrimos la puerta para que pase al controlador!
    next();
  } catch (error) {
    return res.status(403).json({ error: 'El token es inválido o expiró' });
  }
};