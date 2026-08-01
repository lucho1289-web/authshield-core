import {Request,Response,NextFunction} from 'express';

import {createService,getServices,getServiceById,updateService,deleteService} from '../services/service.service';

 export const createServiceController=async(req:Request,res:Response,next:NextFunction)=>{
	try{
	const data= await createService(req.body);
	return(res.status(201).json(data));}
	catch (error){
	next(error);}
			
 }

import {Request,Response,NextFunction} from 'express';
import {getAllServices,getServiceById } from '../services/service.service';

export const getServicesController=async(req:Request,res:Response,next:NextFunction):Promise<void>=>
 {
  try
   { 
     const allservices=await getAllServices();
     return res.status(200).json(allservices);
   }
  catch(error)
   {
     next(error);
   } 
 }

export const getServiceByIdController=async(req:Request,res:Response,next:NextFunction):Promise<void>=>
 {
  const id= Number(req.params.id);
  try
  {
  const serviceid=await getServiceById(id);
  return res.status(200).json(serviceid);
  }
  catch(error)
  {
   next(error);
  }
 }

export const updateServiceController=async(req:Request,res:Response,next:NextFunction):Promise<void>=>
{
 const id= Number(req.params.id);
 try 
 {
   const updatesrvc=await updateService(id,req.body);
   return(res.status(200).json(updatesrvc));
 }
 catch(error)
 {
  next(error);
 }
}

export const deleteServiceController= async(req:Request,res:Response,next:NextFunction):Promise<void>=>
{
	const id=Number(req.params.id);
	try
	{
	 const deletesrvc=await deleteService(id);
	 return res.status(200).json(deletesrvc);
	}
	catch(error)
	{
	 next(error);
	}
}
