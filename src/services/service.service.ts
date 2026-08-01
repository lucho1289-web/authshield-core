import { CreateServiceDTO, Service } from '../types/service.types';
import * as serviceRepository from '../repositories/service.repository';

export const createService = async (data: CreateServiceDTO): Promise<Service> => {
  const newService = await serviceRepository.createService(data);
  return newService;
};

export const getAllServices=async():Promise<Service[]>=>
 {
	return await serviceRepository.getServices();
 }
export const getServiceById = async (id: number): Promise<Service> => {
  const foundservice = await serviceRepository.getServiceById(id);

  if (!foundservice) {
    throw new Error('Servicio no encontrado');
  }

  return foundservice;
};
export const updateService=async(id:number,data:Service):Promise<Service>=>
 {	
	const updatesrvc=await serviceRepository.updateService(id,data);
	if (!updatesrvc){
	 throw new Error('Servicio no encontrado');
	}
	return(updatesrvc)
 }

export const deleteService=async(id:number):Promise<Service>=>
{
	const deletesrvc=await serviceRepository.deleteService(id);
	if (!deletesrvc)
	{
	 throw new Error('Servicio no encontrado');
	}
	return(deletesrvc);
}