import { pool } from '../config/database'; // O import db from '../config/database'
import { Service, CreateServiceDTO } from '../types/service.types';

export const createService = async (data: CreateServiceDTO): Promise<Service> => {
  const query = `
    INSERT INTO services (name, description, price, duration_minutes, is_active)
    VALUES ($1, $2, $3, $4, COALESCE($5, true))
    RETURNING *;
  `;

  // Mapeamos las posiciones $1, $2, $3, $4, $5 con las propiedades del DTO:
  const values = [
    data.name,
    data.description || null, // Si es undefined, guardamos null
    data.price,
    data.duration_minutes,
    data.is_active
  ];

  // Ejecutamos la consulta pasándole la query y el arreglo de valores
  const result = await pool.query(query, values);

  // PostgreSQL devuelve un objeto con la propiedad 'rows'. 
  // 'rows[0]' contiene el registro recién insertado gracias al RETURNING *
  return result.rows[0];
};
 export const getServices=async():Promise<Service[]>=>{
  const query='SELECT * FROM Services WHERE is_active=true';
  const result=await pool.query(query);
  return(result.rows);
 }
 export const getServiceById=async(identification:number):Promise<Service | null>=>
 {const query='SELECT * FROM services WHERE is_active=true AND id=$1';
  const result=await pool.query(query,[identification]);
  return result.rows[0]|| null;
 }
export const updateService=async(id:number,data:Service):Promise<Service|null>=>
{ 
	const query='UPDATE services set name=$1,description=$2,price=$3,duration_minutes=$4 WHERE id=$5 AND is_active=true RETURNING *';
	const result= await pool.query(query,[data.name,data.description,data.price,data.duration_minutes,id]);
	return(result.rows[0]||null);
}

export const deleteService= async (id:number):Promise<Service | null>=>
 {
	const query='UPDATE services SET is_active=$1 WHERE id=$2 AND is_active=true RETURNING *';
        const result= await pool.query(query,[false,id]);
	return(result.rows[0]||null);
 }

export const searchService=async(name:string):Promise <Service | null>=>
{
	const query= 'SELECT * FROM services WHERE name=$1 ';
	const result =await pool.query(query,[name]);
	return(result.rows[0]||null);
}

export const reactivateService=async(id:number):Promise<Service|null>=>
{
	const query='UPDATE services SET is_active=$1 WHERE id=$2 RETURNING *';
	const result=await pool.query(query,[true,id]);
	return(result.rows[0]||null);
}

export const getInactiveServices=async():Promise<Service[]>=>
{
	const query='SELECT * FROM services WHERE is_active=false';
	const result= await pool.query(query);
	return(result.rows);
}
