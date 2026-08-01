 export interface Service{
	id:number;
	name:string;
   	description?:string;
	price:number;
 	duration_minutes:number;
	is_active:boolean;
 }
 export interface CreateServiceDTO{
	name:string;
	description?:string;
	price:number;
	duration_minutes:number;
	is_active?:boolean;
}