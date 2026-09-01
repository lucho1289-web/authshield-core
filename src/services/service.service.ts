import { CreateServiceDTO, Service } from '../types/service.types';
import * as serviceRepository from '../repositories/service.repository';

export const createService = async (data: CreateServiceDTO): Promise<Service> => {
  // 1. Buscamos si el nombre ya existe en la base de datos (activo o inactivo)
  const existingService = await serviceRepository.searchService(data.name);

  // 2. Si existe, evaluamos su estado para lanzar el error correspondiente
  if (existingService) {
    if (existingService.is_active) {
      throw new Error('Ya existe un servicio activo con este nombre');
    } else {
      throw new Error(
        'Este servicio ya existe en la lista de inactivos. Podés reactivarlo desde la sección de inactivos.'
      );
    }
  }

  // 3. Si no existe en ningún estado, creamos el servicio normalmente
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

export const reactivateService=async(id:number):Promise<Service>=>
{
	
	const reactivatedService=await serviceRepository.reactivateService(id);	
	if (!reactivatedService)
	{
	 throw new Error('Servicio no encontrado');
	}
	return(reactivatedService);
	
}

export const getInactiveServices = async (): Promise<Service[]> => {
  const inactiveServices = await serviceRepository.getInactiveServices();
  return inactiveServices;
};
