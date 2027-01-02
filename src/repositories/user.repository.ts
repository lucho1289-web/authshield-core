import { pool } from '../config/database';

export const createUser = async (
  public_id: string,
  user_name: string,
  email: string,
  password_hash: string,
  role_id: number,
  updated_at: Date
) => {
  const text = `
    INSERT INTO users (public_id, user_name, email, password_hash, role_id, updated_at)
    VALUES ($1, $2, $3, $4, $5, $6);
  `;

  const values = [public_id, user_name, email, password_hash, role_id, updated_at];

  try {
    await pool.query(text, values);
  } catch (error) {
    console.error('Error en el repositorio al crear usuario:', error);
    throw error;
  }
}; // <-- Esta es la llave que faltaba para cerrar createUser

export const getUserByEmail = async (email: string) => {
  const query = 'SELECT * FROM users WHERE email = $1';
  const values = [email];

  const result = await pool.query(query, values);

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0];
};

export const getUserByName = async (user_name: string) => {
  const query = 'SELECT * FROM users WHERE user_name = $1';
  const values = [user_name];
  const result = await pool.query(query, values);
  if (result.rows.length === 0) {
    return null;
  }
  return result.rows[0];
};

export const updateUserRoleByEmail=async(email:string,role_id:number)=>{
const query= 'UPDATE users SET role_id=$1 WHERE email=$2 RETURNING user_name,email,role_id'
const values=[role_id,email];
const result=await pool.query(query,values);

if (result.rows.length === 0) {
    return null;
  }
  return result.rows[0];
}




export const getUserById=async(id:number)=>{
  const query= 'SELECT * FROM users WHERE intern_id=$1'
  const result= await pool.query(query,[id]);
  return(result.rows[0]||null)
}


export const getUserByPublicId=async(public_id:string)=>{
  const query= 'SELECT * FROM users WHERE public_id=$1'
  const result= await pool.query(query,[public_id]);
  return(result.rows[0]||null)
}