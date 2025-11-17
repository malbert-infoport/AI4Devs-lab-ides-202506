// Tipos para el dominio de candidatos

export interface Education {
  id?: number;
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startDate: string;
  endDate?: string | null;
  isCurrent: boolean;
}

export interface WorkExperience {
  id?: number;
  company: string;
  position: string;
  description?: string;
  startDate: string;
  endDate?: string | null;
  isCurrent: boolean;
}

export interface Document {
  id: number;
  fileName: string;
  fileType: string;
  fileSize: number;
  documentType: string;
  uploadedAt: string;
}

export interface Candidate {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  education: Education[];
  workExperience: WorkExperience[];
  documents: Document[];
  createdAt: string;
  updatedAt: string;
}

// DTOs para crear candidato
export interface CreateEducationDTO {
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startDate: string;
  endDate?: string | null;
  isCurrent: boolean;
}

export interface CreateWorkExperienceDTO {
  company: string;
  position: string;
  description?: string;
  startDate: string;
  endDate?: string | null;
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

// Tipos para formularios
export interface EducationFormData {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export interface WorkExperienceFormData {
  company: string;
  position: string;
  description: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export interface CandidateFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  education: EducationFormData[];
  workExperience: WorkExperienceFormData[];
}

// Tipos para errores
export interface FieldError {
  field: string;
  message: string;
}

export interface FormErrors {
  [key: string]: string;
}

export interface APIErrorResponse {
  error: string;
  message: string;
  statusCode: number;
  details?: FieldError[];
  timestamp?: string;
  path?: string;
}

// Tipos para estado del formulario
export type FormStatus = 'idle' | 'submitting' | 'success' | 'error';
