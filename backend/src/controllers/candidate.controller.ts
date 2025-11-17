// src/controllers/candidate.controller.ts
import { Request, Response, NextFunction } from 'express';
import { CandidateService } from '../services/candidate.service';
import { CreateCandidateDTO } from '../types/candidate.types';
import prisma from '../config/prisma.config';

const candidateService = new CandidateService(prisma);

export class CandidateController {
  static async createCandidate(req: Request, res: Response, next: NextFunction) {
    try {
      // Parsear datos del body (el parseo de JSON strings ya se hizo en el middleware)
      let candidateData: CreateCandidateDTO = {
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        email: req.body.email,
        phone: req.body.phone,
        address: req.body.address
      };

      // Agregar education y workExperience si existen
      if (req.body.education) {
        candidateData.education = req.body.education;
      }

      if (req.body.workExperience) {
        candidateData.workExperience = req.body.workExperience;
      }

      // Obtener archivo si existe
      const file = req.file;

      // Crear candidato
      const candidate = await candidateService.createCandidate(candidateData, file);

      // Retornar respuesta exitosa
      return res.status(201).json(candidate);
    } catch (error) {
      next(error);
    }
  }
}
