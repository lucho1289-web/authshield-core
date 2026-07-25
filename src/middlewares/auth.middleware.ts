import {Request,Response,NextFunction} from 'express';
import jwt from 'jsonwebtoken';

export const authenticateToken=(req:Request,res:Response,next:NextFunction)=>{

const authHeader = req.headers.authorization;


if (!authHeader || !authHeader.startsWith('Bearer ')) {
  return res.status(401).json({ error: 'Acceso denegado. Token no proporcionado o formato inválido.' });
}

const token = authHeader.split(' ')[1];
try{
 const verif=jwt.verify(token,process.env.JWT_SECRET as string);
 (req as any).user = verif;
 next();
}
catch{
 return res.status(403).json({error:'el token es invalido o expiro'});
}
}