import { z } from 'zod';
import dotenv from 'dotenv';

// Cargamos el archivo .env a process.env
dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),

  // Datos de conexión a Postgres
  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.coerce.number().default(5432),
  DB_USER: z.string(),
  DB_PASSWORD: z.string(),
  DB_NAME: z.string(),

  // Clave secreta para firmar los JWT (la usaremos en el módulo de Auth)
  JWT_SECRET: z.string().min(10, 'La clave JWT debe tener al menos 10 caracteres'),
});

// Validamos process.env contra el esquema
const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error('❌ Error fatal: Variables de entorno inválidas o faltantes:');
  console.error(_env.error.format());
  process.exit(1); // Apaga la aplicación inmediatamente
}

// Exportamos las variables ya parseadas y con tipos inferidos automáticamente
export const env = _env.data;