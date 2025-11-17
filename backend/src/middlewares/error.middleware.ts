// src/middlewares/error.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/custom.errors';
import { Prisma } from '@prisma/client';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('Error:', err);
  console.error('Error type:', err.constructor.name);
  console.error('Error statusCode:', err.statusCode);

  // Error de aplicación personalizado (check by statusCode property)
  if (err.statusCode && err.statusCode !== 500) {
    return res.status(err.statusCode).json({
      error: err.constructor.name,
      message: err.message,
      statusCode: err.statusCode,
      timestamp: new Date().toISOString(),
      path: req.path
    });
  }

  // Error de aplicación personalizado (check by instanceof)
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.constructor.name,
      message: err.message,
      statusCode: err.statusCode,
      timestamp: new Date().toISOString(),
      path: req.path
    });
  }

  // Errores de Prisma
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // Violación de constraint único (email duplicado)
    if (err.code === 'P2002') {
      return res.status(409).json({
        error: 'Conflict',
        message: 'El email ya está registrado',
        statusCode: 409,
        timestamp: new Date().toISOString(),
        path: req.path
      });
    }

    // Foreign key constraint
    if (err.code === 'P2003') {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Referencia inválida a registro relacionado',
        statusCode: 400,
        timestamp: new Date().toISOString(),
        path: req.path
      });
    }
  }

  // Error genérico
  return res.status(500).json({
    error: 'Internal Server Error',
    message: 'Ocurrió un error al procesar la solicitud',
    statusCode: 500,
    timestamp: new Date().toISOString(),
    path: req.path
  });
};
