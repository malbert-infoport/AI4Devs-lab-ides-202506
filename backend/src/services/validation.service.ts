// src/services/validation.service.ts
import { CreateEducationDTO, CreateWorkExperienceDTO } from '../types/candidate.types';
import { ValidationError, ConflictError } from '../errors/custom.errors';
import { PrismaClient } from '@prisma/client';

export class ValidationService {
  // Validar email único
  static async validateUniqueEmail(email: string, prisma: PrismaClient): Promise<void> {
    const existing = await prisma.candidate.findUnique({
      where: { email }
    });

    if (existing) {
      throw new ConflictError(`El email ${email} ya está registrado`);
    }
  }

  // Validar fechas lógicas
  static validateDateRange(
    startDate: Date,
    endDate: Date | null,
    isCurrent: boolean,
    context: string
  ): void {
    if (isCurrent && endDate !== null) {
      throw new ValidationError(
        `${context}: Si está actualmente cursando/trabajando, la fecha de fin debe ser null`
      );
    }

    if (!isCurrent && endDate === null) {
      throw new ValidationError(
        `${context}: Si no está actualmente cursando/trabajando, la fecha de fin es obligatoria`
      );
    }

    if (endDate && startDate > endDate) {
      throw new ValidationError(
        `${context}: La fecha de inicio no puede ser posterior a la fecha de fin`
      );
    }

    const now = new Date();
    if (startDate > now) {
      throw new ValidationError(
        `${context}: La fecha de inicio no puede ser futura`
      );
    }
  }

  // Validar arrays de educación y experiencia
  static validateEducationDates(education: CreateEducationDTO[]): void {
    education.forEach((edu, index) => {
      this.validateDateRange(
        new Date(edu.startDate),
        edu.endDate ? new Date(edu.endDate) : null,
        edu.isCurrent,
        `Educación ${index + 1}`
      );
    });
  }

  static validateWorkExperienceDates(workExperience: CreateWorkExperienceDTO[]): void {
    workExperience.forEach((work, index) => {
      this.validateDateRange(
        new Date(work.startDate),
        work.endDate ? new Date(work.endDate) : null,
        work.isCurrent,
        `Experiencia laboral ${index + 1}`
      );
    });
  }
}
