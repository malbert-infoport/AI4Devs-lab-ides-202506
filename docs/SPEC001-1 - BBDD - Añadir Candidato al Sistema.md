# SPEC001 - Diseño de Base de Datos para HU001: Añadir Candidato al Sistema

## Información del Documento
- **Proyecto**: LTI (Labor Talent Intelligence) - Sistema ATS
- **Historia de Usuario**: HU001 - Añadir Candidato al Sistema
- **Fecha**: 16 de Noviembre de 2025
- **Versión de Base de Datos**: PostgreSQL (latest via Docker)
- **ORM**: Prisma 5.13.0
- **Estado**: Especificación para implementación

---

## 1. Resumen Ejecutivo

Este documento especifica el diseño de base de datos necesario para soportar la funcionalidad de añadir candidatos al sistema ATS. El diseño contempla almacenar información completa del candidato, incluyendo datos personales, educación, experiencia laboral y documentos adjuntos (CV).

### Objetivos del Diseño
- Normalizar datos para evitar redundancia
- Garantizar integridad referencial
- Optimizar consultas frecuentes
- Soportar auditoría y trazabilidad
- Permitir escalabilidad futura

---

## 2. Modelos de Datos Requeridos

### 2.1 Candidate (Candidato)
Almacena la información principal del candidato.

**Campos:**
- `id`: INT - Primary Key, Auto-increment
- `firstName`: VARCHAR(100) - NOT NULL - Nombre del candidato
- `lastName`: VARCHAR(100) - NOT NULL - Apellido del candidato
- `email`: VARCHAR(255) - UNIQUE, NOT NULL - Email único del candidato
- `phone`: VARCHAR(20) - NULLABLE - Teléfono de contacto (formato internacional)
- `address`: TEXT - NULLABLE - Dirección completa del candidato
- `createdAt`: TIMESTAMP(3) - NOT NULL, DEFAULT NOW() - Fecha de creación del registro
- `updatedAt`: TIMESTAMP(3) - NOT NULL - Fecha de última actualización

**Restricciones:**
- Email debe ser único en el sistema
- firstName y lastName son obligatorios
- Email debe ser válido (validación a nivel de aplicación)

**Índices:**
- PRIMARY KEY en `id`
- UNIQUE INDEX en `email`
- INDEX en `lastName, firstName` para búsquedas por nombre
- INDEX en `createdAt` para ordenamiento temporal

---

### 2.2 Education (Educación)
Almacena el historial educativo del candidato.

**Campos:**
- `id`: INT - Primary Key, Auto-increment
- `candidateId`: INT - Foreign Key → Candidate(id), NOT NULL
- `institution`: VARCHAR(255) - NOT NULL - Nombre de la institución educativa
- `degree`: VARCHAR(150) - NOT NULL - Título o grado obtenido
- `fieldOfStudy`: VARCHAR(150) - NULLABLE - Campo de estudio o especialización
- `startDate`: DATE - NOT NULL - Fecha de inicio
- `endDate`: DATE - NULLABLE - Fecha de finalización (NULL si está cursando)
- `isCurrent`: BOOLEAN - NOT NULL, DEFAULT FALSE - Indica si está cursando actualmente
- `createdAt`: TIMESTAMP(3) - NOT NULL, DEFAULT NOW()
- `updatedAt`: TIMESTAMP(3) - NOT NULL

**Restricciones:**
- candidateId es obligatorio (un registro de educación debe pertenecer a un candidato)
- startDate no puede ser mayor que endDate
- Si isCurrent = TRUE, endDate debe ser NULL

**Relaciones:**
- Relación Many-to-One con Candidate
- ON DELETE CASCADE (si se elimina el candidato, se eliminan sus registros educativos)

**Índices:**
- PRIMARY KEY en `id`
- INDEX en `candidateId` para joins eficientes
- INDEX en `startDate DESC` para ordenamiento

---

### 2.3 WorkExperience (Experiencia Laboral)
Almacena el historial laboral del candidato.

**Campos:**
- `id`: INT - Primary Key, Auto-increment
- `candidateId`: INT - Foreign Key → Candidate(id), NOT NULL
- `company`: VARCHAR(255) - NOT NULL - Nombre de la empresa
- `position`: VARCHAR(150) - NOT NULL - Cargo o puesto ocupado
- `description`: TEXT - NULLABLE - Descripción de responsabilidades y logros
- `startDate`: DATE - NOT NULL - Fecha de inicio
- `endDate`: DATE - NULLABLE - Fecha de finalización (NULL si trabaja actualmente)
- `isCurrent`: BOOLEAN - NOT NULL, DEFAULT FALSE - Indica si trabaja actualmente aquí
- `createdAt`: TIMESTAMP(3) - NOT NULL, DEFAULT NOW()
- `updatedAt`: TIMESTAMP(3) - NOT NULL

**Restricciones:**
- candidateId es obligatorio
- startDate no puede ser mayor que endDate
- Si isCurrent = TRUE, endDate debe ser NULL
- company y position son obligatorios

**Relaciones:**
- Relación Many-to-One con Candidate
- ON DELETE CASCADE

**Índices:**
- PRIMARY KEY en `id`
- INDEX en `candidateId`
- INDEX en `startDate DESC` para ordenamiento cronológico

---

### 2.4 Document (Documentos)
Almacena información sobre archivos adjuntos (CVs y otros documentos).

**Campos:**
- `id`: INT - Primary Key, Auto-increment
- `candidateId`: INT - Foreign Key → Candidate(id), NOT NULL
- `fileName`: VARCHAR(255) - NOT NULL - Nombre original del archivo
- `filePath`: VARCHAR(500) - NOT NULL - Ruta de almacenamiento del archivo
- `fileType`: VARCHAR(50) - NOT NULL - Tipo MIME (application/pdf, application/docx)
- `fileSize`: INT - NOT NULL - Tamaño del archivo en bytes
- `documentType`: ENUM('CV', 'COVER_LETTER', 'CERTIFICATE', 'OTHER') - NOT NULL - Tipo de documento
- `uploadedAt`: TIMESTAMP(3) - NOT NULL, DEFAULT NOW() - Fecha de carga
- `createdAt`: TIMESTAMP(3) - NOT NULL, DEFAULT NOW()
- `updatedAt`: TIMESTAMP(3) - NOT NULL

**Restricciones:**
- candidateId es obligatorio
- fileType debe ser 'application/pdf' o 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
- filePath debe ser único
- fileSize debe ser positivo

**Relaciones:**
- Relación Many-to-One con Candidate
- ON DELETE CASCADE

**Índices:**
- PRIMARY KEY en `id`
- INDEX en `candidateId`
- INDEX en `documentType, uploadedAt DESC`

---

## 3. Diagrama de Relaciones (ER)

```
┌──────────────────────────┐
│      Candidate           │
├──────────────────────────┤
│ id (PK)                  │
│ firstName                │
│ lastName                 │
│ email (UNIQUE)           │
│ phone                    │
│ address                  │
│ createdAt                │
│ updatedAt                │
└──────────────────────────┘
           │
           │ 1:N
           ├─────────────────────────┐
           │                         │
           ▼                         ▼
┌──────────────────────┐  ┌──────────────────────┐
│    Education         │  │   WorkExperience     │
├──────────────────────┤  ├──────────────────────┤
│ id (PK)              │  │ id (PK)              │
│ candidateId (FK)     │  │ candidateId (FK)     │
│ institution          │  │ company              │
│ degree               │  │ position             │
│ fieldOfStudy         │  │ description          │
│ startDate            │  │ startDate            │
│ endDate              │  │ endDate              │
│ isCurrent            │  │ isCurrent            │
│ createdAt            │  │ createdAt            │
│ updatedAt            │  │ updatedAt            │
└──────────────────────┘  └──────────────────────┘
           │
           │ 1:N
           ▼
┌──────────────────────────┐
│       Document           │
├──────────────────────────┤
│ id (PK)                  │
│ candidateId (FK)         │
│ fileName                 │
│ filePath                 │
│ fileType                 │
│ fileSize                 │
│ documentType             │
│ uploadedAt               │
│ createdAt                │
│ updatedAt                │
└──────────────────────────┘
```

---

## 4. Schema Prisma Propuesto

```prisma
// Enumeración para tipos de documentos
enum DocumentType {
  CV
  COVER_LETTER
  CERTIFICATE
  OTHER
}

// Modelo principal de Candidato
model Candidate {
  id        Int      @id @default(autoincrement())
  firstName String   @db.VarChar(100)
  lastName  String   @db.VarChar(100)
  email     String   @unique @db.VarChar(255)
  phone     String?  @db.VarChar(20)
  address   String?  @db.Text
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relaciones
  education      Education[]
  workExperience WorkExperience[]
  documents      Document[]

  @@index([lastName, firstName])
  @@index([createdAt])
  @@map("candidates")
}

// Modelo de Educación
model Education {
  id           Int      @id @default(autoincrement())
  candidateId  Int
  institution  String   @db.VarChar(255)
  degree       String   @db.VarChar(150)
  fieldOfStudy String?  @db.VarChar(150)
  startDate    DateTime @db.Date
  endDate      DateTime? @db.Date
  isCurrent    Boolean  @default(false)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  // Relación con Candidate
  candidate Candidate @relation(fields: [candidateId], references: [id], onDelete: Cascade)

  @@index([candidateId])
  @@index([startDate(sort: Desc)])
  @@map("education")
}

// Modelo de Experiencia Laboral
model WorkExperience {
  id          Int      @id @default(autoincrement())
  candidateId Int
  company     String   @db.VarChar(255)
  position    String   @db.VarChar(150)
  description String?  @db.Text
  startDate   DateTime @db.Date
  endDate     DateTime? @db.Date
  isCurrent   Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relación con Candidate
  candidate Candidate @relation(fields: [candidateId], references: [id], onDelete: Cascade)

  @@index([candidateId])
  @@index([startDate(sort: Desc)])
  @@map("work_experience")
}

// Modelo de Documentos
model Document {
  id           Int          @id @default(autoincrement())
  candidateId  Int
  fileName     String       @db.VarChar(255)
  filePath     String       @unique @db.VarChar(500)
  fileType     String       @db.VarChar(50)
  fileSize     Int
  documentType DocumentType
  uploadedAt   DateTime     @default(now())
  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt

  // Relación con Candidate
  candidate Candidate @relation(fields: [candidateId], references: [id], onDelete: Cascade)

  @@index([candidateId])
  @@index([documentType, uploadedAt(sort: Desc)])
  @@map("documents")
}
```

---

## 5. Plan de Migración

### 5.1 Migración Inicial
**Nombre**: `create_candidate_management_schema`

**Comandos a ejecutar:**
```bash
cd backend
npx prisma migrate dev --name create_candidate_management_schema
npx prisma generate
```

**Acciones:**
1. Eliminar modelo `User` existente (si no se usa)
2. Crear tabla `candidates`
3. Crear tabla `education`
4. Crear tabla `work_experience`
5. Crear tabla `documents`
6. Crear índices definidos
7. Establecer foreign keys y constraints

### 5.2 Verificación Post-Migración
```bash
# Abrir Prisma Studio para inspección visual
npx prisma studio

# Verificar estructura en PostgreSQL
docker exec -it <container_id> psql -U LTIdbUser -d LTIdb -c "\dt"
docker exec -it <container_id> psql -U LTIdbUser -d LTIdb -c "\d candidates"
```

---

## 6. Queries Comunes Esperadas

### 6.1 Crear Candidato Completo
```typescript
const newCandidate = await prisma.candidate.create({
  data: {
    firstName: "Juan",
    lastName: "Pérez",
    email: "juan.perez@example.com",
    phone: "+34612345678",
    address: "Calle Principal 123, Madrid",
    education: {
      create: [
        {
          institution: "Universidad Complutense",
          degree: "Ingeniería Informática",
          fieldOfStudy: "Software",
          startDate: new Date("2015-09-01"),
          endDate: new Date("2019-06-30"),
          isCurrent: false
        }
      ]
    },
    workExperience: {
      create: [
        {
          company: "Tech Solutions S.L.",
          position: "Desarrollador Backend",
          description: "Desarrollo de APIs REST",
          startDate: new Date("2019-07-01"),
          isCurrent: true
        }
      ]
    }
  },
  include: {
    education: true,
    workExperience: true
  }
});
```

### 6.2 Obtener Candidato con Toda su Información
```typescript
const candidate = await prisma.candidate.findUnique({
  where: { id: candidateId },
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
```

### 6.3 Buscar Candidatos por Email
```typescript
const candidate = await prisma.candidate.findUnique({
  where: { email: "juan.perez@example.com" }
});
```

### 6.4 Listar Candidatos con Paginación
```typescript
const candidates = await prisma.candidate.findMany({
  skip: (page - 1) * pageSize,
  take: pageSize,
  orderBy: { createdAt: 'desc' },
  include: {
    _count: {
      select: {
        education: true,
        workExperience: true,
        documents: true
      }
    }
  }
});
```

---

## 7. Consideraciones de Seguridad

### 7.1 Protección de Datos Personales (GDPR)
- Implementar soft delete si se requiere retención de datos
- Considerar encriptación de campos sensibles (dirección, teléfono)
- Logs de auditoría para acceso a datos personales

### 7.2 Validaciones
- Email: Formato RFC 5322
- Phone: Formato E.164 internacional
- File uploads: Validar tipo MIME real, no solo extensión
- File size: Límite máximo (ej: 10MB para CVs)

### 7.3 Integridad
- Transactions para operaciones multi-tabla
- Validación de fechas (startDate <= endDate)
- Unicidad de email estricta

---

## 8. Optimizaciones de Performance

### 8.1 Índices Estratégicos
- Email único para búsquedas rápidas de duplicados
- Compound index en (lastName, firstName) para búsquedas por nombre
- Índices en foreign keys para JOINs eficientes
- Índices en fechas para ordenamiento temporal

### 8.2 Queries N+1 Prevention
- Usar `include` de Prisma para eager loading
- Evitar queries en loops
- Usar `select` para limitar campos devueltos

### 8.3 Paginación
- Implementar cursor-based pagination para datasets grandes
- Límite de resultados por defecto (25-50 registros)

---

## 9. Extensibilidad Futura

### 9.1 Campos Preparados para Expansión
- `Candidate` puede expandirse con:
  - `status`: Estado del candidato (ACTIVE, ARCHIVED, HIRED)
  - `source`: Canal de reclutamiento
  - `recruiterId`: Asignación de reclutador responsable
  - `notes`: Notas internas

### 9.2 Tablas Adicionales Planeadas
- `Application`: Postulaciones a ofertas de trabajo
- `Interview`: Entrevistas programadas
- `ApplicationStage`: Etapas del proceso de selección
- `Note`: Notas y comentarios sobre candidatos

---

## 10. Checklist de Implementación

- [ ] Revisar y aprobar el schema propuesto
- [ ] Actualizar archivo `backend/prisma/schema.prisma`
- [ ] Ejecutar `npx prisma migrate dev --name create_candidate_management_schema`
- [ ] Ejecutar `npx prisma generate`
- [ ] Verificar migraciones aplicadas en PostgreSQL
- [ ] Abrir Prisma Studio y validar estructura
- [ ] Crear seed data de prueba (opcional)
- [ ] Documentar cambios en changelog
- [ ] Notificar al equipo de backend que el schema está disponible
- [ ] Crear backup de la base de datos antes de producción

---

## 11. Datos de Prueba (Seed Script Sugerido)

```typescript
// backend/prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Crear candidato de prueba
  const testCandidate = await prisma.candidate.create({
    data: {
      firstName: "María",
      lastName: "García",
      email: "maria.garcia@example.com",
      phone: "+34611223344",
      address: "Avenida de la Constitución 45, Sevilla",
      education: {
        create: {
          institution: "Universidad de Sevilla",
          degree: "Licenciatura en Administración de Empresas",
          fieldOfStudy: "Marketing",
          startDate: new Date("2014-09-01"),
          endDate: new Date("2018-06-30"),
          isCurrent: false
        }
      },
      workExperience: {
        create: {
          company: "Marketing Pro S.L.",
          position: "Marketing Manager",
          description: "Gestión de campañas digitales",
          startDate: new Date("2018-07-01"),
          endDate: new Date("2023-12-31"),
          isCurrent: false
        }
      }
    }
  });

  console.log("Candidato de prueba creado:", testCandidate);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

---

## 12. Referencias

- **Prisma Documentation**: https://www.prisma.io/docs
- **PostgreSQL Data Types**: https://www.postgresql.org/docs/current/datatype.html
- **GDPR Compliance**: https://gdpr.eu/
- **Database Normalization**: https://en.wikipedia.org/wiki/Database_normalization

---

## Control de Versiones del Documento

| Versión | Fecha | Autor | Cambios |
|---------|-------|-------|---------|
| 1.0 | 2025-11-16 | Database Expert Agent | Especificación inicial para HU001 |

---

**Documento aprobado para implementación**: ☐ Sí ☐ No  
**Aprobado por**: _________________  
**Fecha de aprobación**: _________________
