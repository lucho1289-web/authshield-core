import {Request,Response,NextFunction} from 'express';
import {ZodError} from 'zod';
import{AppError} from '../errors/app.error';
export const errorMiddleware=(err:Error,req:Request,res:Response,next:NextFunction)=>
{
	console.error('❌ Error capturado:', err);
	if (err instanceof ZodError)
	{
	 return res.status(400).json({status: 'fail',
         message: 'Error de validación en los datos',
         errors: err.errors.map((e) => 
	({
         field: e.path.join('.'),
         message: e.message,
	})),
       	});
      }
	if (err instanceof AppError)
	{
		return res.status(err.statusCode).json({
		status:'fail',
		message:err.message,

		});

		

	}
	return res.status(500).json({
	status: 'error',
    	message: 'Internal server error',
	});
	
};