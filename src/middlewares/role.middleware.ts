import { Request, Response, NextFunction } from 'express';

export const checkRole = (allowedRoles: number[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // 1. Extraemos el rol del usuario autenticado
    const role = (req as any).user.role_id;

    // 2. Si coincide, permitimos el paso y cortamos la ejecución de la función
    if (allowedRoles.includes(role)) {
      return next();
    }

    // 3. Si no coincide, rebotamos con 403 Forbidden
    return res.status(403).json({ 
      error: 'Acceso denegado: no tenés permisos suficientes para realizar esta acción' 
    });
  };
};