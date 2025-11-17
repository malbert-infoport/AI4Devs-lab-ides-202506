// src/routes/index.ts
import { Router } from 'express';
import candidateRoutes from './candidate.routes';

const router = Router();

// Rutas de candidatos
router.use('/candidates', candidateRoutes);

export default router;
