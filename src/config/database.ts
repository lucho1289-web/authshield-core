import { Pool } from 'pg';
import { env } from './env';

// Instanciamos el pool de conexiones usando las variables del .env
export const pool = new Pool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
});

// Escuchar errores en las conexiones que están en segundo plano
pool.on('error', (err) => {
  console.error('Error inesperado en el cliente de PostgreSQL:', err);
  process.exit(-1);
});