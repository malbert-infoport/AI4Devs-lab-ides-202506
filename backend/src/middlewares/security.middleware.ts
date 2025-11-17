// src/middlewares/security.middleware.ts
import helmet from 'helmet';
import cors from 'cors';

export const securityMiddlewares = [
  // Helmet - Headers de seguridad
  helmet(),
  
  // CORS - Control de acceso
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
];
