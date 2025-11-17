// src/middlewares/validation.middleware.ts
import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

export const validateCreateCandidate = [
  // Validar firstName
  body('firstName')
    .trim()
    .notEmpty().withMessage('Nombre es obligatorio')
    .isLength({ min: 2, max: 100 }).withMessage('Nombre debe tener entre 2 y 100 caracteres')
    .isAlpha('es-ES', { ignore: ' ' }).withMessage('Nombre solo puede contener letras'),

  // Validar lastName
  body('lastName')
    .trim()
    .notEmpty().withMessage('Apellido es obligatorio')
    .isLength({ min: 2, max: 100 }).withMessage('Apellido debe tener entre 2 y 100 caracteres'),

  // Validar email
  body('email')
    .trim()
    .notEmpty().withMessage('Email es obligatorio')
    .isEmail().withMessage('Email debe tener un formato válido')
    .normalizeEmail()
    .isLength({ max: 255 }).withMessage('Email no puede exceder 255 caracteres'),

  // Validar phone (opcional)
  body('phone')
    .optional()
    .trim()
    .matches(/^\+?[1-9]\d{1,14}$/).withMessage('Teléfono debe tener formato internacional (ej: +34612345678)')
    .isLength({ max: 20 }).withMessage('Teléfono no puede exceder 20 caracteres'),

  // Validar address (opcional)
  body('address')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Dirección no puede exceder 500 caracteres'),

  // Validar education array (opcional)
  body('education')
    .optional()
    .isArray().withMessage('Educación debe ser un array'),

  body('education.*.institution')
    .optional()
    .trim()
    .notEmpty().withMessage('Institución es obligatoria')
    .isLength({ max: 255 }).withMessage('Institución no puede exceder 255 caracteres'),

  body('education.*.degree')
    .optional()
    .trim()
    .notEmpty().withMessage('Título es obligatorio')
    .isLength({ max: 150 }).withMessage('Título no puede exceder 150 caracteres'),

  body('education.*.fieldOfStudy')
    .optional()
    .trim()
    .isLength({ max: 150 }).withMessage('Campo de estudio no puede exceder 150 caracteres'),

  body('education.*.startDate')
    .optional()
    .isISO8601().withMessage('Fecha de inicio debe ser una fecha válida (ISO 8601)'),

  body('education.*.endDate')
    .optional({ nullable: true })
    .isISO8601().withMessage('Fecha de fin debe ser una fecha válida (ISO 8601)'),

  body('education.*.isCurrent')
    .optional()
    .isBoolean().withMessage('isCurrent debe ser un booleano'),

  // Validar workExperience array (opcional)
  body('workExperience')
    .optional()
    .isArray().withMessage('Experiencia laboral debe ser un array'),

  body('workExperience.*.company')
    .optional()
    .trim()
    .notEmpty().withMessage('Empresa es obligatoria')
    .isLength({ max: 255 }).withMessage('Empresa no puede exceder 255 caracteres'),

  body('workExperience.*.position')
    .optional()
    .trim()
    .notEmpty().withMessage('Cargo es obligatorio')
    .isLength({ max: 150 }).withMessage('Cargo no puede exceder 150 caracteres'),

  body('workExperience.*.description')
    .optional()
    .trim(),

  body('workExperience.*.startDate')
    .optional()
    .isISO8601().withMessage('Fecha de inicio debe ser una fecha válida (ISO 8601)'),

  body('workExperience.*.endDate')
    .optional({ nullable: true })
    .isISO8601().withMessage('Fecha de fin debe ser una fecha válida (ISO 8601)'),

  body('workExperience.*.isCurrent')
    .optional()
    .isBoolean().withMessage('isCurrent debe ser un booleano'),
];

export const handleValidationErrors = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(err => ({
      field: err.type === 'field' ? (err as any).path : 'unknown',
      message: err.msg
    }));

    return res.status(400).json({
      error: 'Validation Error',
      message: 'Los datos proporcionados no son válidos',
      statusCode: 400,
      details: formattedErrors,
      timestamp: new Date().toISOString(),
      path: req.path
    });
  }

  next();
};
