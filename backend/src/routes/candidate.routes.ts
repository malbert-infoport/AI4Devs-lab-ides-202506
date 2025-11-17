// src/routes/candidate.routes.ts
import { Router } from 'express';
import { CandidateController } from '../controllers/candidate.controller';
import { validateCreateCandidate, handleValidationErrors } from '../middlewares/validation.middleware';
import { uploadCV, handleUploadError } from '../middlewares/upload.middleware';

const router = Router();

// Middleware para parsear JSON strings en multipart/form-data
const parseJsonFields = (req: any, res: any, next: any) => {
  if (req.body.education && typeof req.body.education === 'string') {
    try {
      req.body.education = JSON.parse(req.body.education);
    } catch (error) {
      // Dejar como string, será capturado por validaciones
    }
  }

  if (req.body.workExperience && typeof req.body.workExperience === 'string') {
    try {
      req.body.workExperience = JSON.parse(req.body.workExperience);
    } catch (error) {
      // Dejar como string, será capturado por validaciones
    }
  }

  next();
};

/**
 * @swagger
 * /api/candidates:
 *   post:
 *     summary: Crear un nuevo candidato
 *     description: Crea un candidato con información personal, educación, experiencia laboral y opcionalmente un CV
 *     tags: [Candidates]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - email
 *             properties:
 *               firstName:
 *                 type: string
 *                 example: Juan
 *               lastName:
 *                 type: string
 *                 example: Pérez García
 *               email:
 *                 type: string
 *                 format: email
 *                 example: juan.perez@example.com
 *               phone:
 *                 type: string
 *                 example: +34612345678
 *               address:
 *                 type: string
 *                 example: Calle Principal 123, Madrid
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - email
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               phone:
 *                 type: string
 *               address:
 *                 type: string
 *               education:
 *                 type: string
 *                 description: JSON string del array de educación
 *               workExperience:
 *                 type: string
 *                 description: JSON string del array de experiencia
 *               cvFile:
 *                 type: string
 *                 format: binary
 *                 description: Archivo CV (PDF o DOCX, máx 10MB)
 *     responses:
 *       201:
 *         description: Candidato creado exitosamente
 *       400:
 *         description: Error de validación
 *       409:
 *         description: Email ya registrado
 *       500:
 *         description: Error interno del servidor
 */
router.post(
  '/',
  uploadCV,
  handleUploadError,
  parseJsonFields,
  validateCreateCandidate,
  handleValidationErrors,
  CandidateController.createCandidate
);

export default router;
