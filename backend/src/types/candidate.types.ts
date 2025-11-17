// src/types/candidate.types.ts

export interface CreateEducationDTO {
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startDate: string; // ISO 8601 date
  endDate?: string; // ISO 8601 date, null si isCurrent=true
  isCurrent: boolean;
}

export interface CreateWorkExperienceDTO {
  company: string;
  position: string;
  description?: string;
  startDate: string; // ISO 8601 date
  endDate?: string; // ISO 8601 date, null si isCurrent=true
  isCurrent: boolean;
}

export interface CreateCandidateDTO {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  education?: CreateEducationDTO[];
  workExperience?: CreateWorkExperienceDTO[];
}

export interface CreateCandidateRequest extends CreateCandidateDTO {
  cvFile?: any; // Express.Multer.File - Archivo adjunto
}

export interface CandidateResponseDTO {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  education: EducationResponseDTO[];
  workExperience: WorkExperienceResponseDTO[];
  documents: DocumentResponseDTO[];
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface EducationResponseDTO {
  id: number;
  institution: string;
  degree: string;
  fieldOfStudy: string | null;
  startDate: string; // ISO 8601
  endDate: string | null; // ISO 8601
  isCurrent: boolean;
}

export interface WorkExperienceResponseDTO {
  id: number;
  company: string;
  position: string;
  description: string | null;
  startDate: string; // ISO 8601
  endDate: string | null; // ISO 8601
  isCurrent: boolean;
}

export interface DocumentResponseDTO {
  id: number;
  fileName: string;
  fileType: string;
  fileSize: number;
  documentType: string; // 'CV' | 'COVER_LETTER' | 'CERTIFICATE' | 'OTHER'
  uploadedAt: string; // ISO 8601
}
