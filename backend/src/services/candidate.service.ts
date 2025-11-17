// src/services/candidate.service.ts
import { PrismaClient } from '@prisma/client';
import { CreateCandidateDTO, CandidateResponseDTO } from '../types/candidate.types';
import { ValidationService } from './validation.service';
import { FileService } from './file.service';

export class CandidateService {
  constructor(private prisma: PrismaClient) {}

  async createCandidate(
    data: CreateCandidateDTO,
    file?: Express.Multer.File
  ): Promise<CandidateResponseDTO> {
    // 1. Validar email único
    await ValidationService.validateUniqueEmail(data.email, this.prisma);

    // 2. Validar fechas de educación y experiencia
    if (data.education && data.education.length > 0) {
      ValidationService.validateEducationDates(data.education);
    }

    if (data.workExperience && data.workExperience.length > 0) {
      ValidationService.validateWorkExperienceDates(data.workExperience);
    }

    // 3. Crear candidato en transacción
    const candidate = await this.prisma.$transaction(async (tx) => {
      // Crear candidato
      const newCandidate = await tx.candidate.create({
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone || null,
          address: data.address || null
        }
      });

      // Crear educación (si existe)
      if (data.education && data.education.length > 0) {
        await tx.education.createMany({
          data: data.education.map(edu => ({
            candidateId: newCandidate.id,
            institution: edu.institution,
            degree: edu.degree,
            fieldOfStudy: edu.fieldOfStudy || null,
            startDate: new Date(edu.startDate),
            endDate: edu.endDate ? new Date(edu.endDate) : null,
            isCurrent: edu.isCurrent
          }))
        });
      }

      // Crear experiencia laboral (si existe)
      if (data.workExperience && data.workExperience.length > 0) {
        await tx.workExperience.createMany({
          data: data.workExperience.map(work => ({
            candidateId: newCandidate.id,
            company: work.company,
            position: work.position,
            description: work.description || null,
            startDate: new Date(work.startDate),
            endDate: work.endDate ? new Date(work.endDate) : null,
            isCurrent: work.isCurrent
          }))
        });
      }

      // Guardar archivo (si existe)
      if (file) {
        await FileService.saveFileInfo(newCandidate.id, file, tx as any);
      }

      // Retornar candidato completo
      return await tx.candidate.findUnique({
        where: { id: newCandidate.id },
        include: {
          education: {
            orderBy: { startDate: 'desc' }
          },
          workExperience: {
            orderBy: { startDate: 'desc' }
          },
          documents: {
            orderBy: { uploadedAt: 'desc' }
          }
        }
      });
    });

    return this.mapToResponseDTO(candidate);
  }

  private mapToResponseDTO(candidate: any): CandidateResponseDTO {
    return {
      id: candidate.id,
      firstName: candidate.firstName,
      lastName: candidate.lastName,
      email: candidate.email,
      phone: candidate.phone,
      address: candidate.address,
      education: candidate.education.map((edu: any) => ({
        id: edu.id,
        institution: edu.institution,
        degree: edu.degree,
        fieldOfStudy: edu.fieldOfStudy,
        startDate: edu.startDate.toISOString(),
        endDate: edu.endDate ? edu.endDate.toISOString() : null,
        isCurrent: edu.isCurrent
      })),
      workExperience: candidate.workExperience.map((work: any) => ({
        id: work.id,
        company: work.company,
        position: work.position,
        description: work.description,
        startDate: work.startDate.toISOString(),
        endDate: work.endDate ? work.endDate.toISOString() : null,
        isCurrent: work.isCurrent
      })),
      documents: candidate.documents.map((doc: any) => ({
        id: doc.id,
        fileName: doc.fileName,
        fileType: doc.fileType,
        fileSize: doc.fileSize,
        documentType: doc.documentType,
        uploadedAt: doc.uploadedAt.toISOString()
      })),
      createdAt: candidate.createdAt.toISOString(),
      updatedAt: candidate.updatedAt.toISOString()
    };
  }
}
