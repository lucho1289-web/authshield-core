import { createUser, getUserByEmail,getUserByName } from '../repositories/user.repository';
import * as jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { getRoleIdByName } from '../repositories/role.repository';
import { env } from '../config/env';
import { AppError } from '../errors/app.error';

export const registerUser = async (email: string, user_name: string, password_raw: string) => {
  try {
    // 1. Generamos los datos requeridos
    const validatemail= await getUserByEmail(email);
    if (validatemail){
      throw new AppError('Email ya registrado',409);

    }
    const validatename=await getUserByName(user_name);
    if(validatename){
      throw new AppError('Nombre ya registrado',409)

    }
    const password_hash = await bcrypt.hash(password_raw, 10);
    const public_id = uuidv4();
    const updated_at = new Date();
    
    const role_id = await getRoleIdByName('user');

    // 2. Guardamos en la base de datos
    await createUser(public_id, user_name, email, password_hash, role_id, updated_at);

    // 3. Retornamos la información del usuario creado
    return {
      public_id,
      user_name,
      email,
    };
  } catch (error) {
    console.error('Error en el servicio de registro:', error);
    throw error;
  }
};

export const loginUser = async (email: string, password_raw: string) => {
  // Bloque A: Buscar usuario por email
  const user = await getUserByEmail(email);
  if (!user) {
    throw new Error('Credenciales inválidas');
  }

  // Bloque B: Comparar contraseña
  const isPasswordValid = await bcrypt.compare(password_raw, user.password_hash);
  if (!isPasswordValid) {
    throw new Error('Credenciales inválidas');
  }

  // Bloque C: Generar Token JWT usando env.JWT_SECRET
  const token = jwt.sign(
    { 
      public_id: user.public_id, 
      user_name: user.user_name,
      role_id: user.role_id 
    }, 
    env.JWT_SECRET, 
    { expiresIn: '2h' }
  );

  // Bloque D: Retornar token y datos del usuario
  return {
    token,
    user: {
      public_id: user.public_id,
      user_name: user.user_name,
      email: user.email
    }
  };
};