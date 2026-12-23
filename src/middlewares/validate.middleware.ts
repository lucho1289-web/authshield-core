import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

export const validateBody = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const validation = schema.safeParse(req.body);

    if (validation.success) {
      return next();
    }

    return res.status(400).json({
      error: 'Datos de entrada inválidos',
      details: validation.error.issues,
    });
  };
};


export const validateParams = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const validation = schema.safeParse(req.params);

    if (validation.success) {
      return next();
    }

    return res.status(400).json({
      error: 'Datos de entrada inválidos',
      details: validation.error.issues,
    });
  };
};