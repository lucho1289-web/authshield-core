import express from 'express';
import userRoutes from './routes/user.routes';
import serviceRoutes from './routes/service.routes';
import appointmentRoutes from './routes/appointment.routes';
import {errorMiddleware} from './middlewares/error.middleware';
import {env} from './config/env';
const app = express();

// Middleware obligatorio para que Express entienda el JSON que le manda el frontend
app.use(express.json());

// Enganchamos tus rutas de usuario bajo el prefijo '/api/users'
app.use('/api/users', userRoutes);

app.use('/api/services', serviceRoutes);
app.use('/api/appointments', appointmentRoutes);

app.use(errorMiddleware)

app.listen(env.PORT, () => {
  console.log(`Servidor corriendo con éxito en http://localhost:${env.PORT}`);
});