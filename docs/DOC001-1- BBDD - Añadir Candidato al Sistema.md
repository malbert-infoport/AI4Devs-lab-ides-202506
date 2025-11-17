# DOC001 - Documentación de Base de Datos para Desarrollo Backend

## Información del Documento
- **Proyecto**: LTI (Labor Talent Intelligence) - Sistema ATS
- **Audiencia**: Desarrolladores Backend
- **Versión de Base de Datos**: PostgreSQL (latest via Docker)
- **ORM**: Prisma 5.13.0
- **Fecha**: 16 de Noviembre de 2025
- **Estado**: Implementado y Listo para Desarrollo

---

## 📋 Tabla de Contenidos

1. [Resumen Ejecutivo](#resumen-ejecutivo)
2. [Configuración de Entorno](#configuración-de-entorno)
3. [Modelos de Datos](#modelos-de-datos)
4. [Uso de Prisma Client](#uso-de-prisma-client)
5. [Patrones de Consulta Comunes](#patrones-de-consulta-comunes)
6. [Validaciones y Reglas de Negocio](#validaciones-y-reglas-de-negocio)
7. [Manejo de Errores](#manejo-de-errores)
8. [Transacciones](#transacciones)
9. [Optimización de Performance](#optimización-de-performance)
10. [Testing](#testing)
11. [Migraciones](#migraciones)
12. [Troubleshooting](#troubleshooting)

---

## 1. Resumen Ejecutivo

La base de datos está implementada y lista para desarrollo. Contiene 4 modelos principales para gestionar candidatos en el sistema ATS:

- **Candidate**: Información personal del candidato
- **Education**: Historial educativo (relación 1:N)
- **WorkExperience**: Experiencia laboral (relación 1:N)
- **Document**: Documentos adjuntos como CVs (relación 1:N)

**Estado actual**: ✅ Migración aplicada | ✅ Tablas creadas | ✅ Índices configurados | ✅ Prisma Client generado

---

## 2. Configuración de Entorno

### 2.1 Variables de Entorno

Verificar que `backend/.env` contiene:

```env
DB_USER=LTIdbUser
DB_PASSWORD=D1ymf8wyQEGthFR1E9xhCq
DB_NAME=LTIdb
DB_PORT=5432
DATABASE_URL="postgresql://${DB_USER}:${DB_PASSWORD}@localhost:${DB_PORT}/${DB_NAME}"
```

### 2.2 Conexión a PostgreSQL

El contenedor Docker debe estar corriendo:

```powershell
# Verificar estado
docker ps | Select-String "postgres"

# Iniciar si está detenido
docker-compose up -d
```

### 2.3 Instancia de Prisma Client

**IMPORTANTE**: Usa una única instancia de PrismaClient en toda la aplicación.

**Crear archivo `backend/src/prismaClient.ts`:**

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: ['query', 'error', 'warn'],
});

export default prisma;
```

**Usar en otros archivos:**

```typescript
import prisma from './prismaClient';

// Usar prisma para queries
const candidates = await prisma.candidate.findMany();
```

### 2.4 Comandos Útiles

```powershell
# Generar Prisma Client después de cambios en schema
npm run prisma:generate

# Ver base de datos en interfaz gráfica
npx prisma studio

# Verificar formato del schema
npx prisma format

# Validar schema sin tocar DB
npx prisma validate
```

---

## 3. Modelos de Datos

### 3.1 Candidate (Candidato)

**Tabla**: `candidates`

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | NO | Primary Key, auto-increment |
| `firstName` | String (100) | NO | Nombre del candidato |
| `lastName` | String (100) | NO | Apellido del candidato |
| `email` | String (255) | NO | Email único |
| `phone` | String (20) | SÍ | Teléfono internacional |
| `address` | Text | SÍ | Dirección completa |
| `createdAt` | DateTime | NO | Timestamp de creación |
| `updatedAt` | DateTime | NO | Timestamp de actualización |

**Relaciones:**
- `education[]` - Uno a muchos con Education
- `workExperience[]` - Uno a muchos con WorkExperience
- `documents[]` - Uno a muchos con Document

**Índices:**
- Email (UNIQUE)
- (lastName, firstName) - Composite index
- createdAt

**Tipos TypeScript:**

```typescript
import { Candidate } from '@prisma/client';

// Tipo básico
const candidate: Candidate = {
  id: 1,
  firstName: "Juan",
  lastName: "Pérez",
  email: "juan@example.com",
  phone: "+34612345678",
  address: "Calle Principal 123",
  createdAt: new Date(),
  updatedAt: new Date()
};

// Con relaciones incluidas
import { Prisma } from '@prisma/client';

type CandidateWithRelations = Prisma.CandidateGetPayload<{
  include: {
    education: true;
    workExperience: true;
    documents: true;
  }
}>;
```

---

### 3.2 Education (Educación)

**Tabla**: `education`

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | NO | Primary Key |
| `candidateId` | Int | NO | FK a candidates |
| `institution` | String (255) | NO | Institución educativa |
| `degree` | String (150) | NO | Título obtenido |
| `fieldOfStudy` | String (150) | SÍ | Campo de estudio |
| `startDate` | Date | NO | Fecha de inicio |
| `endDate` | Date | SÍ | Fecha fin (NULL si cursando) |
| `isCurrent` | Boolean | NO | ¿Cursando actualmente? |
| `createdAt` | DateTime | NO | Timestamp creación |
| `updatedAt` | DateTime | NO | Timestamp actualización |

**Relaciones:**
- `candidate` - Muchos a uno con Candidate (ON DELETE CASCADE)

**Reglas de negocio:**
- Si `isCurrent = true`, entonces `endDate` debe ser `null`
- `startDate` debe ser <= `endDate` (si endDate existe)

**Tipos TypeScript:**

```typescript
import { Education } from '@prisma/client';

const education: Education = {
  id: 1,
  candidateId: 1,
  institution: "Universidad Complutense",
  degree: "Ingeniería Informática",
  fieldOfStudy: "Software",
  startDate: new Date("2015-09-01"),
  endDate: new Date("2019-06-30"),
  isCurrent: false,
  createdAt: new Date(),
  updatedAt: new Date()
};
```

---

### 3.3 WorkExperience (Experiencia Laboral)

**Tabla**: `work_experience`

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | NO | Primary Key |
| `candidateId` | Int | NO | FK a candidates |
| `company` | String (255) | NO | Nombre de la empresa |
| `position` | String (150) | NO | Cargo/Posición |
| `description` | Text | SÍ | Descripción del rol |
| `startDate` | Date | NO | Fecha de inicio |
| `endDate` | Date | SÍ | Fecha fin (NULL si actual) |
| `isCurrent` | Boolean | NO | ¿Trabaja actualmente? |
| `createdAt` | DateTime | NO | Timestamp creación |
| `updatedAt` | DateTime | NO | Timestamp actualización |

**Relaciones:**
- `candidate` - Muchos a uno con Candidate (ON DELETE CASCADE)

**Reglas de negocio:**
- Si `isCurrent = true`, entonces `endDate` debe ser `null`
- `startDate` debe ser <= `endDate` (si endDate existe)

**Tipos TypeScript:**

```typescript
import { WorkExperience } from '@prisma/client';

const workExp: WorkExperience = {
  id: 1,
  candidateId: 1,
  company: "Tech Solutions S.L.",
  position: "Backend Developer",
  description: "Desarrollo de APIs REST",
  startDate: new Date("2019-07-01"),
  endDate: null,
  isCurrent: true,
  createdAt: new Date(),
  updatedAt: new Date()
};
```

---

### 3.4 Document (Documentos)

**Tabla**: `documents`

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | Int | NO | Primary Key |
| `candidateId` | Int | NO | FK a candidates |
| `fileName` | String (255) | NO | Nombre original |
| `filePath` | String (500) | NO | Ruta de almacenamiento (UNIQUE) |
| `fileType` | String (50) | NO | MIME type |
| `fileSize` | Int | NO | Tamaño en bytes |
| `documentType` | DocumentType | NO | Enum tipo de documento |
| `uploadedAt` | DateTime | NO | Fecha de carga |
| `createdAt` | DateTime | NO | Timestamp creación |
| `updatedAt` | DateTime | NO | Timestamp actualización |

**Enum DocumentType:**
- `CV` - Curriculum Vitae
- `COVER_LETTER` - Carta de presentación
- `CERTIFICATE` - Certificados
- `OTHER` - Otros documentos

**Relaciones:**
- `candidate` - Muchos a uno con Candidate (ON DELETE CASCADE)

**Tipos TypeScript:**

```typescript
import { Document, DocumentType } from '@prisma/client';

const document: Document = {
  id: 1,
  candidateId: 1,
  fileName: "CV_Juan_Perez.pdf",
  filePath: "/uploads/candidates/1/cv_1234567890.pdf",
  fileType: "application/pdf",
  fileSize: 524288, // 512 KB
  documentType: DocumentType.CV,
  uploadedAt: new Date(),
  createdAt: new Date(),
  updatedAt: new Date()
};
```

---

## 4. Uso de Prisma Client

### 4.1 Importación Correcta

```typescript
// Importar cliente singleton
import prisma from './prismaClient';

// Importar tipos
import { Candidate, Education, WorkExperience, Document, DocumentType } from '@prisma/client';
import { Prisma } from '@prisma/client';
```

### 4.2 Operaciones CRUD Básicas

#### Create (Crear)

```typescript
// Crear candidato simple
const newCandidate = await prisma.candidate.create({
  data: {
    firstName: "María",
    lastName: "García",
    email: "maria.garcia@example.com",
    phone: "+34611223344",
    address: "Calle Mayor 45, Madrid"
  }
});

// Crear candidato con relaciones anidadas
const candidateComplete = await prisma.candidate.create({
  data: {
    firstName: "Juan",
    lastName: "Pérez",
    email: "juan.perez@example.com",
    phone: "+34612345678",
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
          company: "Tech Solutions",
          position: "Backend Developer",
          description: "Desarrollo de APIs",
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

#### Read (Leer)

```typescript
// Obtener todos los candidatos
const allCandidates = await prisma.candidate.findMany();

// Obtener candidato por ID con relaciones
const candidate = await prisma.candidate.findUnique({
  where: { id: 1 },
  include: {
    education: {
      orderBy: { startDate: 'desc' }
    },
    workExperience: {
      orderBy: { startDate: 'desc' }
    },
    documents: {
      where: { documentType: DocumentType.CV },
      orderBy: { uploadedAt: 'desc' }
    }
  }
});

// Buscar por email
const candidateByEmail = await prisma.candidate.findUnique({
  where: { email: "juan.perez@example.com" }
});

// Buscar con filtros
const candidates = await prisma.candidate.findMany({
  where: {
    OR: [
      { firstName: { contains: "Juan", mode: 'insensitive' } },
      { lastName: { contains: "Juan", mode: 'insensitive' } }
    ]
  },
  orderBy: { createdAt: 'desc' }
});

// Paginación
const page = 1;
const pageSize = 10;
const candidatesPaginated = await prisma.candidate.findMany({
  skip: (page - 1) * pageSize,
  take: pageSize,
  orderBy: { createdAt: 'desc' }
});

// Contar registros
const totalCandidates = await prisma.candidate.count();
```

#### Update (Actualizar)

```typescript
// Actualizar candidato
const updated = await prisma.candidate.update({
  where: { id: 1 },
  data: {
    phone: "+34699887766",
    address: "Nueva Dirección 123"
  }
});

// Actualizar o crear (upsert)
const upserted = await prisma.candidate.upsert({
  where: { email: "nuevo@example.com" },
  update: {
    firstName: "Actualizado",
    lastName: "Apellido"
  },
  create: {
    firstName: "Nuevo",
    lastName: "Candidato",
    email: "nuevo@example.com"
  }
});

// Agregar educación a candidato existente
const addedEducation = await prisma.education.create({
  data: {
    candidateId: 1,
    institution: "ESIC Business School",
    degree: "Master en Marketing",
    startDate: new Date("2020-09-01"),
    endDate: new Date("2021-06-30"),
    isCurrent: false
  }
});
```

#### Delete (Eliminar)

```typescript
// Eliminar candidato (CASCADE elimina relaciones)
const deleted = await prisma.candidate.delete({
  where: { id: 1 }
});

// Eliminar múltiples
const deletedMany = await prisma.candidate.deleteMany({
  where: {
    createdAt: {
      lt: new Date("2020-01-01")
    }
  }
});

// Eliminar educación específica
await prisma.education.delete({
  where: { id: 5 }
});
```

---

## 5. Patrones de Consulta Comunes

### 5.1 Búsqueda de Candidatos

```typescript
// Búsqueda por nombre (case-insensitive)
async function searchCandidates(searchTerm: string) {
  return await prisma.candidate.findMany({
    where: {
      OR: [
        { firstName: { contains: searchTerm, mode: 'insensitive' } },
        { lastName: { contains: searchTerm, mode: 'insensitive' } },
        { email: { contains: searchTerm, mode: 'insensitive' } }
      ]
    },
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
}

// Candidatos recientes
async function getRecentCandidates(limit: number = 10) {
  return await prisma.candidate.findMany({
    take: limit,
    orderBy: { createdAt: 'desc' },
    include: {
      education: { take: 1, orderBy: { startDate: 'desc' } },
      workExperience: { take: 1, orderBy: { startDate: 'desc' } }
    }
  });
}

// Candidatos con experiencia actual
async function getCandidatesWithCurrentJob() {
  return await prisma.candidate.findMany({
    where: {
      workExperience: {
        some: {
          isCurrent: true
        }
      }
    },
    include: {
      workExperience: {
        where: { isCurrent: true }
      }
    }
  });
}
```

### 5.2 Estadísticas y Agregaciones

```typescript
// Contar candidatos por mes
async function getCandidateStats() {
  const stats = await prisma.candidate.groupBy({
    by: ['createdAt'],
    _count: true
  });
  return stats;
}

// Obtener candidatos con conteo de relaciones
async function getCandidatesWithCounts() {
  return await prisma.candidate.findMany({
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      createdAt: true,
      _count: {
        select: {
          education: true,
          workExperience: true,
          documents: true
        }
      }
    }
  });
}
```

### 5.3 Consultas con Relaciones Profundas

```typescript
// Obtener perfil completo del candidato
async function getCandidateProfile(candidateId: number) {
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

  if (!candidate) {
    throw new Error(`Candidato con ID ${candidateId} no encontrado`);
  }

  return candidate;
}

// Solo seleccionar campos específicos
async function getCandidateSummary(candidateId: number) {
  return await prisma.candidate.findUnique({
    where: { id: candidateId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      education: {
        select: {
          institution: true,
          degree: true,
          endDate: true
        },
        orderBy: { endDate: 'desc' },
        take: 1
      },
      workExperience: {
        select: {
          company: true,
          position: true,
          isCurrent: true
        },
        where: { isCurrent: true }
      }
    }
  });
}
```

---

## 6. Validaciones y Reglas de Negocio

### 6.1 Validación de Email Único

```typescript
async function validateUniqueEmail(email: string, excludeId?: number) {
  const existing = await prisma.candidate.findUnique({
    where: { email }
  });

  if (existing && existing.id !== excludeId) {
    throw new Error('El email ya está registrado');
  }
}

// Uso en creación
async function createCandidate(data: any) {
  await validateUniqueEmail(data.email);
  
  return await prisma.candidate.create({
    data
  });
}
```

### 6.2 Validación de Fechas

```typescript
function validateDates(startDate: Date, endDate: Date | null, isCurrent: boolean) {
  // Si es actual, endDate debe ser null
  if (isCurrent && endDate !== null) {
    throw new Error('Si está cursando/trabajando actualmente, endDate debe ser null');
  }

  // Si no es actual, endDate es requerido
  if (!isCurrent && endDate === null) {
    throw new Error('endDate es requerido si no está actualmente cursando/trabajando');
  }

  // startDate no puede ser mayor que endDate
  if (endDate && startDate > endDate) {
    throw new Error('La fecha de inicio no puede ser posterior a la fecha de fin');
  }

  // Fechas no pueden ser futuras (opcional)
  const now = new Date();
  if (startDate > now) {
    throw new Error('La fecha de inicio no puede ser futura');
  }
}

// Uso en creación de educación
async function addEducation(candidateId: number, data: any) {
  validateDates(data.startDate, data.endDate, data.isCurrent);
  
  return await prisma.education.create({
    data: {
      ...data,
      candidateId
    }
  });
}
```

### 6.3 Validación de Archivos

```typescript
const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

function validateFile(fileType: string, fileSize: number) {
  if (!ALLOWED_FILE_TYPES.includes(fileType)) {
    throw new Error('Tipo de archivo no permitido. Solo PDF y DOCX');
  }

  if (fileSize > MAX_FILE_SIZE) {
    throw new Error(`Archivo demasiado grande. Máximo ${MAX_FILE_SIZE / 1024 / 1024}MB`);
  }
}

async function uploadDocument(
  candidateId: number,
  fileName: string,
  filePath: string,
  fileType: string,
  fileSize: number,
  documentType: DocumentType
) {
  validateFile(fileType, fileSize);

  return await prisma.document.create({
    data: {
      candidateId,
      fileName,
      filePath,
      fileType,
      fileSize,
      documentType
    }
  });
}
```

---

## 7. Manejo de Errores

### 7.1 Errores Comunes de Prisma

```typescript
import { Prisma } from '@prisma/client';

async function handlePrismaError(error: any) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // Error de violación de constraint único
    if (error.code === 'P2002') {
      const field = error.meta?.target;
      throw new Error(`Ya existe un registro con ese ${field}`);
    }

    // Registro no encontrado
    if (error.code === 'P2025') {
      throw new Error('Registro no encontrado');
    }

    // Foreign key constraint violation
    if (error.code === 'P2003') {
      throw new Error('Referencia inválida a registro relacionado');
    }
  }

  // Error genérico
  throw error;
}

// Uso en funciones
async function getCandidateById(id: number) {
  try {
    const candidate = await prisma.candidate.findUniqueOrThrow({
      where: { id },
      include: {
        education: true,
        workExperience: true,
        documents: true
      }
    });
    return candidate;
  } catch (error) {
    return handlePrismaError(error);
  }
}
```

### 7.2 Códigos de Error Prisma Importantes

| Código | Descripción | Manejo Sugerido |
|--------|-------------|-----------------|
| P2002 | Unique constraint violation | Validar unicidad antes de insertar |
| P2003 | Foreign key constraint failed | Verificar que el registro padre existe |
| P2025 | Record not found | Retornar 404 Not Found |
| P2014 | Required relation violation | Incluir datos relacionados requeridos |
| P2016 | Query interpretation error | Verificar sintaxis de query |

---

## 8. Transacciones

### 8.1 Transacciones Básicas

```typescript
// Crear candidato con todas sus relaciones en una transacción
async function createCandidateWithProfile(candidateData: any) {
  return await prisma.$transaction(async (tx) => {
    // Crear candidato
    const candidate = await tx.candidate.create({
      data: {
        firstName: candidateData.firstName,
        lastName: candidateData.lastName,
        email: candidateData.email,
        phone: candidateData.phone,
        address: candidateData.address
      }
    });

    // Crear educación
    if (candidateData.education && candidateData.education.length > 0) {
      await tx.education.createMany({
        data: candidateData.education.map((edu: any) => ({
          ...edu,
          candidateId: candidate.id
        }))
      });
    }

    // Crear experiencia laboral
    if (candidateData.workExperience && candidateData.workExperience.length > 0) {
      await tx.workExperience.createMany({
        data: candidateData.workExperience.map((work: any) => ({
          ...work,
          candidateId: candidate.id
        }))
      });
    }

    // Retornar candidato completo
    return await tx.candidate.findUnique({
      where: { id: candidate.id },
      include: {
        education: true,
        workExperience: true
      }
    });
  });
}
```

### 8.2 Transacciones con Rollback

```typescript
async function transferCandidateData(fromCandidateId: number, toCandidateId: number) {
  try {
    return await prisma.$transaction(async (tx) => {
      // Verificar que ambos candidatos existen
      const fromCandidate = await tx.candidate.findUniqueOrThrow({
        where: { id: fromCandidateId }
      });
      
      const toCandidate = await tx.candidate.findUniqueOrThrow({
        where: { id: toCandidateId }
      });

      // Transferir educación
      await tx.education.updateMany({
        where: { candidateId: fromCandidateId },
        data: { candidateId: toCandidateId }
      });

      // Transferir experiencia
      await tx.workExperience.updateMany({
        where: { candidateId: fromCandidateId },
        data: { candidateId: toCandidateId }
      });

      // Eliminar candidato origen
      await tx.candidate.delete({
        where: { id: fromCandidateId }
      });

      return toCandidate;
    });
  } catch (error) {
    console.error('Error en transacción:', error);
    throw new Error('No se pudo transferir los datos del candidato');
  }
}
```

---

## 9. Optimización de Performance

### 9.1 Evitar N+1 Queries

❌ **MAL (N+1 queries):**

```typescript
const candidates = await prisma.candidate.findMany();

for (const candidate of candidates) {
  // Esto hace una query por cada candidato!
  const education = await prisma.education.findMany({
    where: { candidateId: candidate.id }
  });
}
```

✅ **BIEN (1 query con include):**

```typescript
const candidates = await prisma.candidate.findMany({
  include: {
    education: true,
    workExperience: true
  }
});
```

### 9.2 Selección de Campos

```typescript
// Solo seleccionar campos necesarios
const candidatesLight = await prisma.candidate.findMany({
  select: {
    id: true,
    firstName: true,
    lastName: true,
    email: true
    // No incluir address si no es necesario
  }
});
```

### 9.3 Índices Existentes

Los siguientes campos ya tienen índices para búsquedas rápidas:

- `candidates.email` (UNIQUE INDEX)
- `candidates.lastName + firstName` (COMPOSITE INDEX)
- `candidates.createdAt` (INDEX)
- `education.candidateId` (FK INDEX)
- `workExperience.candidateId` (FK INDEX)
- `documents.candidateId` (FK INDEX)

**Úsalos en tus queries WHERE:**

```typescript
// Rápido (usa índice)
await prisma.candidate.findUnique({ where: { email: "test@test.com" } });

// Rápido (usa índice compuesto)
await prisma.candidate.findMany({
  where: { lastName: "Pérez" },
  orderBy: { firstName: 'asc' }
});
```

### 9.4 Paginación Eficiente

```typescript
// Cursor-based pagination (más eficiente para datasets grandes)
async function getCandidatesPaginated(cursor?: number, take: number = 10) {
  return await prisma.candidate.findMany({
    take: take + 1, // +1 para saber si hay más páginas
    ...(cursor && {
      cursor: { id: cursor },
      skip: 1 // Saltar el cursor
    }),
    orderBy: { id: 'asc' },
    include: {
      _count: {
        select: { education: true, workExperience: true }
      }
    }
  });
}
```

---

## 10. Testing

### 10.1 Setup de Testing

```typescript
// test/setup.ts
import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';

const prisma = new PrismaClient();

beforeAll(async () => {
  // Aplicar migraciones en base de datos de test
  execSync('npx prisma migrate deploy');
});

afterAll(async () => {
  // Limpiar y desconectar
  await prisma.$disconnect();
});

afterEach(async () => {
  // Limpiar datos entre tests
  await prisma.document.deleteMany();
  await prisma.workExperience.deleteMany();
  await prisma.education.deleteMany();
  await prisma.candidate.deleteMany();
});

export { prisma };
```

### 10.2 Tests de Ejemplo

```typescript
// test/candidate.test.ts
import { prisma } from './setup';
import { createCandidate, getCandidateById } from '../src/candidateService';

describe('Candidate Service', () => {
  test('should create a candidate', async () => {
    const data = {
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      phone: '+34611223344'
    };

    const candidate = await createCandidate(data);

    expect(candidate).toBeDefined();
    expect(candidate.email).toBe(data.email);
    expect(candidate.id).toBeGreaterThan(0);
  });

  test('should not create duplicate email', async () => {
    const data = {
      firstName: 'Test',
      lastName: 'User',
      email: 'duplicate@example.com'
    };

    await createCandidate(data);

    await expect(createCandidate(data)).rejects.toThrow();
  });

  test('should get candidate with relations', async () => {
    const candidate = await prisma.candidate.create({
      data: {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.test@example.com',
        education: {
          create: {
            institution: 'Test University',
            degree: 'Test Degree',
            startDate: new Date('2015-09-01'),
            endDate: new Date('2019-06-30'),
            isCurrent: false
          }
        }
      }
    });

    const result = await getCandidateById(candidate.id);

    expect(result.education).toHaveLength(1);
    expect(result.education[0].institution).toBe('Test University');
  });
});
```

---

## 11. Migraciones

### 11.1 Comandos de Migración

```powershell
# Crear nueva migración (development)
npx prisma migrate dev --name nombre_descriptivo

# Aplicar migraciones pendientes (production)
npx prisma migrate deploy

# Ver estado de migraciones
npx prisma migrate status

# Resetear base de datos (CUIDADO: Borra todo)
npx prisma migrate reset
```

### 11.2 Workflow de Migraciones

1. **Modificar `schema.prisma`**
2. **Crear migración**: `npx prisma migrate dev --name add_new_field`
3. **Verificar SQL** en `prisma/migrations/`
4. **Generar cliente**: `npx prisma generate`
5. **Actualizar código** para usar nuevos campos
6. **Probar** en desarrollo
7. **Commit** schema + migración
8. **Deploy** en producción con `migrate deploy`

### 11.3 Migración Actual

Ya aplicada: `20251116212219_create_candidate_management_schema`

Contiene:
- Creación de tabla `candidates`
- Creación de tabla `education`
- Creación de tabla `work_experience`
- Creación de tabla `documents`
- Enum `DocumentType`
- Todos los índices y foreign keys

---

## 12. Troubleshooting

### 12.1 Problemas Comunes

#### Error: "Can't reach database server"

```powershell
# Verificar que PostgreSQL está corriendo
docker ps | Select-String "postgres"

# Iniciar contenedor
docker-compose up -d

# Verificar logs
docker logs ai4devs-lab-ides-202506-db-1
```

#### Error: "EPERM: operation not permitted" en prisma generate

```powershell
# Cerrar todos los procesos de Node.js
# Reiniciar VS Code
# Ejecutar de nuevo
npx prisma generate
```

#### Error: "Invalid `prisma.xxx` invocation"

- Verificar que ejecutaste `npx prisma generate` después de cambios en schema
- Reiniciar TypeScript server en VS Code (Ctrl+Shift+P → "Restart TS Server")

#### Base de datos desincronizada

```powershell
# Ver estado de migraciones
npx prisma migrate status

# Si hay migraciones pendientes
npx prisma migrate deploy

# En desarrollo, resetear completamente
npx prisma migrate reset
```

### 12.2 Debugging

#### Habilitar logs de queries

```typescript
const prisma = new PrismaClient({
  log: [
    { level: 'query', emit: 'event' },
    { level: 'error', emit: 'stdout' },
    { level: 'warn', emit: 'stdout' }
  ]
});

prisma.$on('query', (e) => {
  console.log('Query: ' + e.query);
  console.log('Duration: ' + e.duration + 'ms');
});
```

#### Prisma Studio

```powershell
# Abrir GUI para explorar datos
npx prisma studio
```

Abre en `http://localhost:5555`

---

## 📚 Recursos Adicionales

### Documentación Oficial
- **Prisma Docs**: https://www.prisma.io/docs
- **Prisma Client API**: https://www.prisma.io/docs/reference/api-reference/prisma-client-reference
- **PostgreSQL Docs**: https://www.postgresql.org/docs/

### Archivos del Proyecto
- **Schema**: `backend/prisma/schema.prisma`
- **Migraciones**: `backend/prisma/migrations/`
- **Seed**: `backend/prisma/seed.ts`
- **Variables de entorno**: `backend/.env`

### Comandos Rápidos

```powershell
# Ver schema formateado
npx prisma format

# Abrir Studio
npx prisma studio

# Validar schema
npx prisma validate

# Ver migraciones aplicadas
npx prisma migrate status

# Ejecutar seed
npm run prisma:seed
```

---

## ✅ Checklist de Implementación

Antes de empezar a desarrollar endpoints, verifica:

- [ ] PostgreSQL corriendo en Docker
- [ ] Variables de entorno en `.env` configuradas
- [ ] Prisma Client generado (`npx prisma generate`)
- [ ] Migraciones aplicadas (tablas creadas)
- [ ] Archivo `prismaClient.ts` creado con singleton
- [ ] Tipos importados correctamente desde `@prisma/client`
- [ ] Tests configurados (opcional)

**¡Estás listo para desarrollar! 🚀**

---

**Documento creado**: 16 de Noviembre de 2025  
**Última actualización**: 16 de Noviembre de 2025  
**Autor**: Database Expert Agent  
**Versión**: 1.0
