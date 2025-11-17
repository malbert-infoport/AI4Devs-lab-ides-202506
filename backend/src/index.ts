import { Request, Response, NextFunction } from 'express';
import express from 'express';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.config';
import { securityMiddlewares } from './middlewares/security.middleware';
import { errorHandler } from './middlewares/error.middleware';
import apiRoutes from './routes/index';
import prisma from './config/prisma.config';

dotenv.config();

export const app = express();
export default prisma;

const port = 3010;

// Middlewares de seguridad
securityMiddlewares.forEach(middleware => app.use(middleware));

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Documentación Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Ruta principal
app.get('/', (req, res) => {
  res.send('Hola LTI!');
});

// Rutas de la API
app.use('/api', apiRoutes);

// Middleware de manejo de errores (debe ir al final)
app.use(errorHandler);

// Solo iniciar el servidor si no estamos en modo test
if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
    console.log(`API Documentation available at http://localhost:${port}/api-docs`);
  });
}
