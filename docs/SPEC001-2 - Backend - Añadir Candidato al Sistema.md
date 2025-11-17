# SPEC002 - Especificación Técnica Backend: Añadir Candidato al Sistema

## Información del Documento
- **Proyecto**: LTI (Labor Talent Intelligence) - Sistema ATS
- **Historia de Usuario**: HU001 - Añadir Candidato al Sistema
- **Audiencia**: Desarrolladores Backend
- **Tecnologías**: Node.js, TypeScript 4.9.5, Express 4.19.2, Prisma 5.13.0
- **Fecha**: 16 de Noviembre de 2025
- **Estado**: Especificación para Implementación

---

## 📋 Tabla de Contenidos

1. [Resumen Ejecutivo](#resumen-ejecutivo)
2. [Requisitos Funcionales](#requisitos-funcionales)
3. [Arquitectura de API](#arquitectura-de-api)
4. [Modelos y Tipos TypeScript](#modelos-y-tipos-typescript)
5. [Endpoints REST](#endpoints-rest)
6. [Validaciones](#validaciones)
7. [Manejo de Archivos](#manejo-de-archivos)
8. [Servicios y Lógica de Negocio](#servicios-y-lógica-de-negocio)
9. [Manejo de Errores](#manejo-de-errores)
10. [Seguridad](#seguridad)
11. [Testing](#testing)
12. [Documentación API (Swagger)](#documentación-api-swagger)
13. [Estructura de Archivos](#estructura-de-archivos)
14. [Checklist de Implementación](#checklist-de-implementación)

---

## 1. Resumen Ejecutivo

Este documento especifica la implementación backend necesaria para soportar la funcionalidad de **añadir candidatos al sistema ATS** (HU001). 

### Alcance
- API RESTful para crear candidatos con información completa
- Validación de datos de entrada
- Gestión de carga de archivos (CV en PDF/DOCX)
- Transacciones para garantizar integridad de datos
- Manejo robusto de errores
- Documentación automática con Swagger

### Stack Tecnológico
- **Runtime**: Node.js con TypeScript 4.9.5
- **Framework**: Express 4.19.2
- **ORM**: Prisma 5.13.0
- **Base de Datos**: PostgreSQL (puerto 3010)
- **Validación**: express-validator (a instalar)
- **File Upload**: multer (a instalar)
- **Documentación**: Swagger (swagger-jsdoc, swagger-ui-express)

---

## 2. Requisitos Funcionales

### 2.1 Requisitos de HU001

**RF-001**: El sistema debe permitir crear un candidato con la siguiente información:
- Datos personales: nombre, apellido, email, teléfono, dirección
- Educación: institución, título, campo de estudio, fechas
- Experiencia laboral: empresa, cargo, descripción, fechas
- Documentos: CV en formato PDF o DOCX

**RF-002**: El sistema debe validar:
- Email con formato válido y único
- Campos obligatorios (nombre, apellido, email)
- Formato de teléfono internacional
- Fechas lógicas (inicio <= fin)
- Tipos de archivo permitidos (PDF, DOCX)
- Tamaño máximo de archivo (10 MB)

**RF-003**: El sistema debe retornar:
- Éxito: Candidato creado con ID y datos completos (201 Created)
- Error de validación: Detalles específicos de campos inválidos (400 Bad Request)
- Error de duplicado: Email ya existe (409 Conflict)
- Error del servidor: Mensaje genérico (500 Internal Server Error)

**RF-004**: El sistema debe garantizar:
- Atomicidad: Si falla algo, nada se guarda (transacciones)
- Integridad: Relaciones FK correctas entre tablas
- Trazabilidad: Timestamps automáticos (createdAt, updatedAt)

---

## 3. Arquitectura de API

### 3.1 Patrón de Arquitectura

**Arquitectura en Capas (Layered Architecture)**

```
┌─────────────────────────────────┐
│    Controllers (Rutas)          │  ← Manejo de HTTP requests/responses
├─────────────────────────────────┤
│    Services (Lógica Negocio)    │  ← Validaciones y coordinación
├─────────────────────────────────┤
│    Repositories (Prisma)        │  ← Acceso a datos
├─────────────────────────────────┤
│    Database (PostgreSQL)        │  ← Persistencia
└─────────────────────────────────┘
```

### 3.2 Flujo de Petición

```
1. Cliente → POST /api/candidates
2. Middleware → Validación de entrada (express-validator)
3. Middleware → Subida de archivo (multer)
4. Controller → Parseo de datos y llamada a Service
5. Service → Validaciones de negocio
6. Service → Transacción Prisma
7. Repository → Operaciones DB (Prisma)
8. Service → Retorno de resultado
9. Controller → Respuesta HTTP formateada
10. Cliente ← Respuesta JSON
```

---

## 4. Modelos y Tipos TypeScript

### 4.1 DTOs (Data Transfer Objects)

**CreateCandidateDTO** - Request Body

```typescript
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
  cvFile?: Express.Multer.File; // Archivo adjunto
}
```

**CandidateResponseDTO** - Response Body

```typescript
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
```

### 4.2 Tipos de Error

```typescript
// src/types/error.types.ts

export interface ValidationError {
  field: string;
  message: string;
}

export interface ErrorResponseDTO {
  error: string;
  message: string;
  statusCode: number;
  details?: ValidationError[];
  timestamp: string;
  path: string;
}
```

---

## 5. Endpoints REST

### 5.1 POST /api/candidates

**Propósito**: Crear un nuevo candidato con toda su información

**Request**

```http
POST /api/candidates HTTP/1.1
Host: localhost:3010
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary

------WebKitFormBoundary
Content-Disposition: form-data; name="firstName"

Juan
------WebKitFormBoundary
Content-Disposition: form-data; name="lastName"

Pérez García
------WebKitFormBoundary
Content-Disposition: form-data; name="email"

juan.perez@example.com
------WebKitFormBoundary
Content-Disposition: form-data; name="phone"

+34612345678
------WebKitFormBoundary
Content-Disposition: form-data; name="address"

Calle Principal 123, Madrid
------WebKitFormBoundary
Content-Disposition: form-data; name="education"

[
  {
    "institution": "Universidad Complutense de Madrid",
    "degree": "Ingeniería Informática",
    "fieldOfStudy": "Software",
    "startDate": "2015-09-01",
    "endDate": "2019-06-30",
    "isCurrent": false
  }
]
------WebKitFormBoundary
Content-Disposition: form-data; name="workExperience"

[
  {
    "company": "Tech Solutions S.L.",
    "position": "Backend Developer",
    "description": "Desarrollo de APIs REST con Node.js",
    "startDate": "2019-07-01",
    "isCurrent": true
  }
]
------WebKitFormBoundary
Content-Disposition: form-data; name="cvFile"; filename="CV_Juan_Perez.pdf"
Content-Type: application/pdf

<binary data>
------WebKitFormBoundary--
```

**Alternativa JSON (sin archivo)**

```http
POST /api/candidates HTTP/1.1
Host: localhost:3010
Content-Type: application/json

{
  "firstName": "Juan",
  "lastName": "Pérez García",
  "email": "juan.perez@example.com",
  "phone": "+34612345678",
  "address": "Calle Principal 123, Madrid",
  "education": [
    {
      "institution": "Universidad Complutense de Madrid",
      "degree": "Ingeniería Informática",
      "fieldOfStudy": "Software",
      "startDate": "2015-09-01",
      "endDate": "2019-06-30",
      "isCurrent": false
    }
  ],
  "workExperience": [
    {
      "company": "Tech Solutions S.L.",
      "position": "Backend Developer",
      "description": "Desarrollo de APIs REST con Node.js",
      "startDate": "2019-07-01",
      "isCurrent": true
    }
  ]
}
```

**Response: 201 Created**

```json
{
  "id": 1,
  "firstName": "Juan",
  "lastName": "Pérez García",
  "email": "juan.perez@example.com",
  "phone": "+34612345678",
  "address": "Calle Principal 123, Madrid",
  "education": [
    {
      "id": 1,
      "institution": "Universidad Complutense de Madrid",
      "degree": "Ingeniería Informática",
      "fieldOfStudy": "Software",
      "startDate": "2015-09-01T00:00:00.000Z",
      "endDate": "2019-06-30T00:00:00.000Z",
      "isCurrent": false
    }
  ],
  "workExperience": [
    {
      "id": 1,
      "company": "Tech Solutions S.L.",
      "position": "Backend Developer",
      "description": "Desarrollo de APIs REST con Node.js",
      "startDate": "2019-07-01T00:00:00.000Z",
      "endDate": null,
      "isCurrent": true
    }
  ],
  "documents": [
    {
      "id": 1,
      "fileName": "CV_Juan_Perez.pdf",
      "fileType": "application/pdf",
      "fileSize": 524288,
      "documentType": "CV",
      "uploadedAt": "2025-11-16T22:30:00.000Z"
    }
  ],
  "createdAt": "2025-11-16T22:30:00.000Z",
  "updatedAt": "2025-11-16T22:30:00.000Z"
}
```

**Response: 400 Bad Request (Validación)**

```json
{
  "error": "Validation Error",
  "message": "Los datos proporcionados no son válidos",
  "statusCode": 400,
  "details": [
    {
      "field": "email",
      "message": "Email debe tener un formato válido"
    },
    {
      "field": "firstName",
      "message": "Nombre es obligatorio"
    }
  ],
  "timestamp": "2025-11-16T22:30:00.000Z",
  "path": "/api/candidates"
}
```

**Response: 409 Conflict (Email Duplicado)**

```json
{
  "error": "Conflict",
  "message": "El email juan.perez@example.com ya está registrado",
  "statusCode": 409,
  "timestamp": "2025-11-16T22:30:00.000Z",
  "path": "/api/candidates"
}
```

**Response: 500 Internal Server Error**

```json
{
  "error": "Internal Server Error",
  "message": "Ocurrió un error al procesar la solicitud",
  "statusCode": 500,
  "timestamp": "2025-11-16T22:30:00.000Z",
  "path": "/api/candidates"
}
```

### 5.2 Endpoints Adicionales Recomendados

```typescript
GET    /api/candidates          // Listar candidatos (paginado)
GET    /api/candidates/:id      // Obtener candidato por ID
PUT    /api/candidates/:id      // Actualizar candidato
DELETE /api/candidates/:id      // Eliminar candidato
GET    /api/candidates/:id/documents/:documentId/download  // Descargar CV
```

---

## 6. Validaciones

### 6.1 Validaciones de Entrada (express-validator)

**Instalar dependencia:**

```bash
npm install express-validator
```

**Middleware de Validación**

```typescript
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
      field: err.type === 'field' ? err.path : 'unknown',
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
```

### 6.2 Validaciones de Negocio (Service Layer)

```typescript
// src/services/validation.service.ts

export class ValidationService {
  // Validar email único
  static async validateUniqueEmail(email: string, prisma: any): Promise<void> {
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
```

---

## 7. Manejo de Archivos

### 7.1 Configuración de Multer

**Instalar dependencia:**

```bash
npm install multer
npm install --save-dev @types/multer
```

**Middleware de Upload**

```typescript
// src/middlewares/upload.middleware.ts
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Request } from 'express';

// Configurar almacenamiento
const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/candidates');
    
    // Crear directorio si no existe
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir);
  },
  filename: (req: Request, file: Express.Multer.File, cb) => {
    // Generar nombre único: cv_timestamp_random.ext
    const uniqueSuffix = `${Date.now()}_${Math.round(Math.random() * 1E9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `cv_${uniqueSuffix}${ext}`);
  }
});

// Filtro de tipos de archivo
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimeTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document' // DOCX
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tipo de archivo no permitido. Solo se aceptan PDF y DOCX'));
  }
};

// Configurar multer
export const uploadCV = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10 MB
  }
}).single('cvFile'); // Campo 'cvFile' en el form-data

// Middleware de manejo de errores de upload
export const handleUploadError = (err: any, req: Request, res: any, next: any) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'File Too Large',
        message: 'El archivo no puede exceder 10 MB',
        statusCode: 400,
        timestamp: new Date().toISOString(),
        path: req.path
      });
    }
  }
  
  if (err) {
    return res.status(400).json({
      error: 'Upload Error',
      message: err.message,
      statusCode: 400,
      timestamp: new Date().toISOString(),
      path: req.path
    });
  }
  
  next();
};
```

### 7.2 Servicio de Gestión de Archivos

```typescript
// src/services/file.service.ts
import fs from 'fs';
import path from 'path';

export class FileService {
  static async saveFileInfo(
    candidateId: number,
    file: Express.Multer.File,
    prisma: any
  ) {
    const relativePath = `/uploads/candidates/${file.filename}`;
    
    return await prisma.document.create({
      data: {
        candidateId: candidateId,
        fileName: file.originalname,
        filePath: relativePath,
        fileType: file.mimetype,
        fileSize: file.size,
        documentType: 'CV'
      }
    });
  }

  static async deleteFile(filePath: string): Promise<void> {
    const absolutePath = path.join(__dirname, '../..', filePath);
    
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }
  }

  static getAbsolutePath(relativePath: string): string {
    return path.join(__dirname, '../..', relativePath);
  }
}
```

---

## 8. Servicios y Lógica de Negocio

### 8.1 CandidateService

```typescript
// src/services/candidate.service.ts
import { PrismaClient } from '@prisma/client';
import { CreateCandidateDTO, CandidateResponseDTO } from '../types/candidate.types';
import { ValidationService } from './validation.service';
import { FileService } from './file.service';
import { ConflictError, ValidationError } from '../errors/custom.errors';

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
    const candidate = await this.prisma.$transaction(async (tx: any) => {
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
        await FileService.saveFileInfo(newCandidate.id, file, tx);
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
```

---

## 9. Manejo de Errores

### 9.1 Clases de Error Personalizadas

```typescript
// src/errors/custom.errors.ts

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(message, 404);
  }
}

export class InternalServerError extends AppError {
  constructor(message: string = 'Error interno del servidor') {
    super(message, 500);
  }
}
```

### 9.2 Middleware de Manejo de Errores Global

```typescript
// src/middlewares/error.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/custom.errors';
import { Prisma } from '@prisma/client';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('Error:', err);

  // Error de aplicación personalizado
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.name,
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
```

---

## 10. Seguridad

### 10.1 Middleware de Seguridad

**Instalar dependencias:**

```bash
npm install helmet cors
npm install --save-dev @types/cors
```

**Configuración:**

```typescript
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
```

### 10.2 Sanitización de Entrada

```typescript
// Ya cubierto por express-validator con .trim(), .escape(), .normalizeEmail()
```

### 10.3 Rate Limiting (Opcional)

```bash
npm install express-rate-limit
```

```typescript
// src/middlewares/ratelimit.middleware.ts
import rateLimit from 'express-rate-limit';

export const createCandidateRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // Máximo 10 solicitudes por IP
  message: {
    error: 'Too Many Requests',
    message: 'Demasiadas solicitudes. Por favor, intente más tarde.',
    statusCode: 429
  }
});
```

---

## 11. Testing

### 11.1 Tests Unitarios (Service)

```typescript
// src/tests/services/candidate.service.test.ts
import { CandidateService } from '../../services/candidate.service';
import { PrismaClient } from '@prisma/client';
import { ConflictError, ValidationError } from '../../errors/custom.errors';

const prisma = new PrismaClient();
const candidateService = new CandidateService(prisma);

describe('CandidateService', () => {
  beforeEach(async () => {
    // Limpiar base de datos
    await prisma.document.deleteMany();
    await prisma.workExperience.deleteMany();
    await prisma.education.deleteMany();
    await prisma.candidate.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('createCandidate', () => {
    it('debe crear un candidato con datos básicos', async () => {
      const data = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.test@example.com',
        phone: '+34612345678'
      };

      const result = await candidateService.createCandidate(data);

      expect(result).toBeDefined();
      expect(result.id).toBeGreaterThan(0);
      expect(result.email).toBe(data.email);
      expect(result.firstName).toBe(data.firstName);
    });

    it('debe crear un candidato con educación', async () => {
      const data = {
        firstName: 'María',
        lastName: 'García',
        email: 'maria.test@example.com',
        education: [
          {
            institution: 'Test University',
            degree: 'Test Degree',
            startDate: '2015-09-01',
            endDate: '2019-06-30',
            isCurrent: false
          }
        ]
      };

      const result = await candidateService.createCandidate(data);

      expect(result.education).toHaveLength(1);
      expect(result.education[0].institution).toBe('Test University');
    });

    it('debe lanzar error si email está duplicado', async () => {
      const data = {
        firstName: 'Test',
        lastName: 'User',
        email: 'duplicate@example.com'
      };

      await candidateService.createCandidate(data);

      await expect(
        candidateService.createCandidate(data)
      ).rejects.toThrow(ConflictError);
    });

    it('debe lanzar error si fecha de inicio > fecha fin', async () => {
      const data = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        education: [
          {
            institution: 'Test',
            degree: 'Test',
            startDate: '2020-01-01',
            endDate: '2019-01-01', // Error: fin antes de inicio
            isCurrent: false
          }
        ]
      };

      await expect(
        candidateService.createCandidate(data)
      ).rejects.toThrow(ValidationError);
    });
  });
});
```

### 11.2 Tests de Integración (API)

```typescript
// src/tests/api/candidates.api.test.ts
import request from 'supertest';
import { app } from '../../index';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('POST /api/candidates', () => {
  beforeEach(async () => {
    await prisma.document.deleteMany();
    await prisma.workExperience.deleteMany();
    await prisma.education.deleteMany();
    await prisma.candidate.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('debe retornar 201 al crear candidato válido', async () => {
    const response = await request(app)
      .post('/api/candidates')
      .send({
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.api.test@example.com',
        phone: '+34612345678'
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
    expect(response.body.email).toBe('juan.api.test@example.com');
  });

  it('debe retornar 400 si falta email', async () => {
    const response = await request(app)
      .post('/api/candidates')
      .send({
        firstName: 'Juan',
        lastName: 'Pérez'
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Validation Error');
  });

  it('debe retornar 409 si email está duplicado', async () => {
    const data = {
      firstName: 'Test',
      lastName: 'User',
      email: 'duplicate.api@example.com'
    };

    await request(app).post('/api/candidates').send(data);
    
    const response = await request(app).post('/api/candidates').send(data);

    expect(response.status).toBe(409);
    expect(response.body.error).toBe('Conflict');
  });

  it('debe aceptar multipart/form-data con archivo', async () => {
    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', 'Juan')
      .field('lastName', 'Pérez')
      .field('email', 'juan.file@example.com')
      .attach('cvFile', Buffer.from('fake pdf content'), {
        filename: 'test.pdf',
        contentType: 'application/pdf'
      });

    expect(response.status).toBe(201);
    expect(response.body.documents).toHaveLength(1);
    expect(response.body.documents[0].fileName).toBe('test.pdf');
  });
});
```

---

## 12. Documentación API (Swagger)

### 12.1 Configuración de Swagger

```typescript
// src/config/swagger.config.ts
import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'LTI ATS API',
      version: '1.0.0',
      description: 'API del Sistema de Seguimiento de Candidatos (ATS) de LTI',
      contact: {
        name: 'Equipo de Desarrollo',
        email: 'dev@lti.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3010',
        description: 'Servidor de Desarrollo'
      }
    ],
    components: {
      schemas: {
        Candidate: {
          type: 'object',
          required: ['firstName', 'lastName', 'email'],
          properties: {
            id: { type: 'integer', example: 1 },
            firstName: { type: 'string', example: 'Juan' },
            lastName: { type: 'string', example: 'Pérez García' },
            email: { type: 'string', format: 'email', example: 'juan.perez@example.com' },
            phone: { type: 'string', example: '+34612345678', nullable: true },
            address: { type: 'string', example: 'Calle Principal 123, Madrid', nullable: true },
            education: { type: 'array', items: { $ref: '#/components/schemas/Education' } },
            workExperience: { type: 'array', items: { $ref: '#/components/schemas/WorkExperience' } },
            documents: { type: 'array', items: { $ref: '#/components/schemas/Document' } },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Education: {
          type: 'object',
          required: ['institution', 'degree', 'startDate', 'isCurrent'],
          properties: {
            id: { type: 'integer' },
            institution: { type: 'string', example: 'Universidad Complutense' },
            degree: { type: 'string', example: 'Ingeniería Informática' },
            fieldOfStudy: { type: 'string', example: 'Software', nullable: true },
            startDate: { type: 'string', format: 'date', example: '2015-09-01' },
            endDate: { type: 'string', format: 'date', example: '2019-06-30', nullable: true },
            isCurrent: { type: 'boolean', example: false }
          }
        },
        WorkExperience: {
          type: 'object',
          required: ['company', 'position', 'startDate', 'isCurrent'],
          properties: {
            id: { type: 'integer' },
            company: { type: 'string', example: 'Tech Solutions S.L.' },
            position: { type: 'string', example: 'Backend Developer' },
            description: { type: 'string', example: 'Desarrollo de APIs REST', nullable: true },
            startDate: { type: 'string', format: 'date', example: '2019-07-01' },
            endDate: { type: 'string', format: 'date', nullable: true },
            isCurrent: { type: 'boolean', example: true }
          }
        },
        Document: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            fileName: { type: 'string', example: 'CV_Juan_Perez.pdf' },
            fileType: { type: 'string', example: 'application/pdf' },
            fileSize: { type: 'integer', example: 524288 },
            documentType: { type: 'string', enum: ['CV', 'COVER_LETTER', 'CERTIFICATE', 'OTHER'] },
            uploadedAt: { type: 'string', format: 'date-time' }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            error: { type: 'string', example: 'Validation Error' },
            message: { type: 'string', example: 'Los datos proporcionados no son válidos' },
            statusCode: { type: 'integer', example: 400 },
            details: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string', example: 'email' },
                  message: { type: 'string', example: 'Email es obligatorio' }
                }
              }
            },
            timestamp: { type: 'string', format: 'date-time' },
            path: { type: 'string', example: '/api/candidates' }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts']
};

export const swaggerSpec = swaggerJsdoc(options);
```

### 12.2 Documentación de Endpoint

```typescript
// src/routes/candidate.routes.ts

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
 *               education:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/Education'
 *               workExperience:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/WorkExperience'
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
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Candidate'
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Email ya registrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
```

---

## 13. Estructura de Archivos

```
backend/
├── src/
│   ├── config/
│   │   ├── prisma.config.ts           # Instancia singleton de Prisma
│   │   └── swagger.config.ts          # Configuración de Swagger
│   ├── controllers/
│   │   └── candidate.controller.ts    # Controlador de candidatos
│   ├── services/
│   │   ├── candidate.service.ts       # Lógica de negocio de candidatos
│   │   ├── validation.service.ts      # Validaciones de negocio
│   │   └── file.service.ts            # Gestión de archivos
│   ├── middlewares/
│   │   ├── validation.middleware.ts   # Validación con express-validator
│   │   ├── upload.middleware.ts       # Multer para archivos
│   │   ├── error.middleware.ts        # Manejo global de errores
│   │   ├── security.middleware.ts     # Helmet, CORS
│   │   └── ratelimit.middleware.ts    # Rate limiting (opcional)
│   ├── routes/
│   │   ├── index.ts                   # Router principal
│   │   └── candidate.routes.ts        # Rutas de candidatos
│   ├── types/
│   │   ├── candidate.types.ts         # DTOs y tipos de candidatos
│   │   └── error.types.ts             # Tipos de errores
│   ├── errors/
│   │   └── custom.errors.ts           # Clases de error personalizadas
│   ├── tests/
│   │   ├── services/
│   │   │   └── candidate.service.test.ts
│   │   └── api/
│   │       └── candidates.api.test.ts
│   └── index.ts                       # Punto de entrada principal
├── uploads/
│   └── candidates/                    # Archivos CV cargados
├── prisma/
│   ├── schema.prisma                  # Schema de base de datos
│   ├── migrations/                    # Migraciones
│   └── seed.ts                        # Script de semilla
├── .env                               # Variables de entorno
├── .env.example                       # Ejemplo de variables
├── package.json
├── tsconfig.json
└── jest.config.js
```

---

## 14. Checklist de Implementación

### Fase 1: Setup y Configuración
- [ ] Instalar dependencias nuevas (`express-validator`, `multer`, `helmet`, `cors`)
- [ ] Crear estructura de carpetas (controllers, services, middlewares, types, errors)
- [ ] Configurar `prismaClient` singleton en `config/prisma.config.ts`
- [ ] Configurar Swagger en `config/swagger.config.ts`
- [ ] Crear tipos TypeScript en `types/candidate.types.ts` y `types/error.types.ts`
- [ ] Crear clases de error en `errors/custom.errors.ts`

### Fase 2: Validaciones y Middlewares
- [ ] Implementar `validation.middleware.ts` con express-validator
- [ ] Implementar `upload.middleware.ts` con multer
- [ ] Implementar `error.middleware.ts` para manejo global de errores
- [ ] Implementar `security.middleware.ts` con helmet y CORS
- [ ] (Opcional) Implementar `ratelimit.middleware.ts`

### Fase 3: Servicios
- [ ] Implementar `validation.service.ts` con lógica de validación de negocio
- [ ] Implementar `file.service.ts` para gestión de archivos
- [ ] Implementar `candidate.service.ts` con método `createCandidate()`
- [ ] Implementar mapeo a DTOs de respuesta

### Fase 4: Controladores y Rutas
- [ ] Implementar `candidate.controller.ts` con método POST
- [ ] Implementar `candidate.routes.ts` con ruta `/api/candidates`
- [ ] Integrar middlewares en las rutas (validación, upload, autenticación)
- [ ] Configurar router principal en `routes/index.ts`

### Fase 5: Documentación
- [ ] Documentar endpoint con anotaciones Swagger en rutas
- [ ] Configurar `/api-docs` para Swagger UI
- [ ] Verificar esquemas en Swagger UI

### Fase 6: Testing
- [ ] Escribir tests unitarios de `CandidateService`
- [ ] Escribir tests de integración de API
- [ ] Verificar cobertura de tests (>80%)
- [ ] Ejecutar `npm test` y verificar que todos pasan

### Fase 7: Integración y Pruebas
- [ ] Probar endpoint con Postman/Thunder Client
- [ ] Probar con datos válidos (success case)
- [ ] Probar con datos inválidos (error cases)
- [ ] Probar carga de archivo PDF
- [ ] Probar carga de archivo DOCX
- [ ] Probar límite de tamaño de archivo
- [ ] Probar email duplicado
- [ ] Verificar transacciones (rollback si falla algo)
- [ ] Verificar que archivos se guardan correctamente

### Fase 8: Deploy y Monitoreo
- [ ] Configurar variables de entorno para producción
- [ ] Configurar logging (Winston o similar)
- [ ] Configurar monitoreo de errores (Sentry o similar)
- [ ] Documentar API en README
- [ ] Crear script de deployment

---

## 📚 Dependencias a Instalar

```bash
# Validación
npm install express-validator

# Subida de archivos
npm install multer
npm install --save-dev @types/multer

# Seguridad
npm install helmet cors
npm install --save-dev @types/cors

# Rate limiting (opcional)
npm install express-rate-limit
```

---

## 🚀 Comandos de Desarrollo

```powershell
# Desarrollo con hot reload
npm run dev

# Build para producción
npm run build

# Ejecutar tests
npm test

# Verificar cobertura de tests
npm test -- --coverage

# Generar Prisma Client
npm run prisma:generate

# Ver documentación API
# Abrir http://localhost:3010/api-docs
```

---

## 📝 Notas Adicionales

### Mejoras Futuras
- Implementar autenticación JWT para endpoints
- Agregar paginación en listado de candidatos
- Implementar búsqueda y filtros avanzados
- Agregar webhooks para notificaciones
- Implementar caché con Redis
- Agregar compresión de respuestas (compression middleware)
- Implementar soft delete para candidatos
- Agregar versionado de API (v1, v2)

### Consideraciones de Producción
- Usar almacenamiento en la nube para archivos (AWS S3, Azure Blob)
- Implementar CDN para archivos estáticos
- Configurar backup automático de base de datos
- Implementar monitoreo de rendimiento (APM)
- Configurar límites de recursos (memory, CPU)
- Implementar circuit breakers para resiliencia
- Agregar health checks (`/health`, `/ready`)

---

**Documento creado**: 16 de Noviembre de 2025  
**Última actualización**: 16 de Noviembre de 2025  
**Autor**: Backend Node.js Expert Agent  
**Versión**: 1.0  
**Estado**: ✅ Listo para Implementación
