# SPEC001-3 - Frontend - Añadir Candidato al Sistema

**Proyecto**: LTI ATS  
**HU**: HU001  
**Versión**: 1.0  
**Fecha**: 2025-11-16

---

## CONTEXTO

Frontend React para formulario de creación de candidatos. Consume API REST backend (puerto 3010). Permite entrada de datos personales, educación, experiencia laboral y CV (PDF/DOCX).

---

## OBJETIVOS

- Capturar datos completos del candidato
- Validar datos antes de enviar
- Subir archivo CV opcional
- Mostrar feedback claro (éxito/error)
- Soportar arrays dinámicos (educación, experiencia)

---

## INPUTS (Form Fields)

### Datos Personales
| Campo | Tipo | Requerido | Validación |
|-------|------|-----------|------------|
| firstName | text | ✅ | 2-100 chars, solo letras |
| lastName | text | ✅ | 2-100 chars |
| email | email | ✅ | formato válido, único |
| phone | tel | ❌ | formato internacional |
| address | textarea | ❌ | max 500 chars |

### Educación (Array Dinámico)
| Campo | Tipo | Requerido | Validación |
|-------|------|-----------|------------|
| institution | text | ✅ | max 255 chars |
| degree | text | ✅ | max 150 chars |
| fieldOfStudy | text | ❌ | max 150 chars |
| startDate | date | ✅ | YYYY-MM-DD, no futuro |
| endDate | date | ❌ | YYYY-MM-DD, > startDate |
| isCurrent | checkbox | ✅ | boolean |

### Experiencia Laboral (Array Dinámico)
| Campo | Tipo | Requerido | Validación |
|-------|------|-----------|------------|
| company | text | ✅ | max 255 chars |
| position | text | ✅ | max 150 chars |
| description | textarea | ❌ | sin límite |
| startDate | date | ✅ | YYYY-MM-DD, no futuro |
| endDate | date | ❌ | YYYY-MM-DD, > startDate |
| isCurrent | checkbox | ✅ | boolean |

### CV
| Campo | Tipo | Requerido | Validación |
|-------|------|-----------|------------|
| cvFile | file | ❌ | PDF/DOCX, max 10MB |

---

## OUTPUTS (Payload API)

### JSON (sin archivo)
```json
{
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "phone": "string",
  "address": "string",
  "education": [
    {
      "institution": "string",
      "degree": "string",
      "fieldOfStudy": "string",
      "startDate": "YYYY-MM-DD",
      "endDate": "YYYY-MM-DD",
      "isCurrent": boolean
    }
  ],
  "workExperience": [
    {
      "company": "string",
      "position": "string",
      "description": "string",
      "startDate": "YYYY-MM-DD",
      "endDate": "YYYY-MM-DD",
      "isCurrent": boolean
    }
  ]
}
```

### FormData (con archivo)
- Campos básicos: append directo
- Arrays: JSON.stringify antes de append
- cvFile: append como File object

---

## REGLAS FUNCIONALES

1. **isCurrent = true** → endDate debe ser null
2. **isCurrent = false** → endDate obligatorio
3. **startDate < endDate** siempre
4. **startDate no futuro**
5. **Email único** (validado por backend)
6. **Arrays dinámicos**: botones +/- para agregar/eliminar
7. **Arrays vacíos permitidos**
8. **Submit deshabilitado durante loading**

---

## VALIDACIONES FRONTEND

### Pre-submit
- Campos requeridos no vacíos
- Formatos correctos (email, phone)
- Fechas lógicas (start < end, no futuras)
- Consistencia isCurrent/endDate
- Archivo: tipo y tamaño

### Post-submit
- Mostrar errores backend por campo
- Email duplicado: mensaje específico
- Error genérico: mensaje global

---

## FLUJOS UI

### Happy Path
1. Usuario rellena campos obligatorios
2. Añade educación (opcional)
3. Añade experiencia (opcional)
4. Sube CV (opcional)
5. Click Submit
6. Loading spinner
7. Success message + reset form

### Error Path
1. Click Submit con errores
2. Mostrar errores inline por campo
3. Focus en primer campo con error
4. Usuario corrige
5. Retry

### Backend Error
1. Submit OK frontend
2. Backend retorna 400/409/500
3. Mostrar mensaje según código
4. Permitir retry

---

## STATES ESENCIALES

```typescript
{
  formData: CandidateFormData,
  cvFile: File | null,
  errors: Record<string, string>,
  loading: boolean,
  submitStatus: 'idle' | 'success' | 'error'
}
```

---

## ENDPOINTS BACKEND

**POST** `/api/candidates`

**Headers**:
- `Content-Type: application/json` (sin archivo)
- `Content-Type: multipart/form-data` (con archivo)

**URL**: `http://localhost:3010/api/candidates`

**Responses**:
- **201**: Created → candidato con id
- **400**: Bad Request → errores de validación
- **409**: Conflict → email duplicado
- **500**: Internal Server Error → error servidor

---

## ERRORES

| Código | Causa | Acción Frontend |
|--------|-------|-----------------|
| 400 | Validación | Mostrar `details[]` por campo |
| 409 | Email duplicado | Mensaje en campo email |
| 500 | Servidor | Mensaje genérico + retry |
| 0 | Red | "Sin conexión, verifique red" |

### Estructura Error Backend
```json
{
  "error": "ValidationError",
  "message": "Los datos no son válidos",
  "statusCode": 400,
  "details": [
    {
      "field": "email",
      "message": "Email inválido"
    }
  ]
}
```

---

## EJEMPLO PAYLOAD

```json
{
  "firstName": "Juan",
  "lastName": "Pérez",
  "email": "juan.perez@example.com",
  "phone": "+34612345678",
  "education": [
    {
      "institution": "Universidad Complutense",
      "degree": "Ingeniería Informática",
      "startDate": "2015-09-01",
      "endDate": "2019-06-30",
      "isCurrent": false
    }
  ],
  "workExperience": [
    {
      "company": "Tech Solutions",
      "position": "Backend Developer",
      "startDate": "2019-07-01",
      "isCurrent": true
    }
  ]
}
```

---

## COMPONENTES PRINCIPALES

- `AddCandidateForm`: Container
- `PersonalInfoSection`: Datos personales
- `EducationSection`: Array dinámico educación
- `WorkExperienceSection`: Array dinámico experiencia
- `CVUploadSection`: Subida archivo
- `FormActions`: Botones submit/reset

---

## DEPENDENCIAS

- React 18.3.1
- TypeScript 4.9.5
- axios (HTTP client)
- date-fns (manejo fechas)

---

## NOTAS

- Validar frontend NO reemplaza validación backend
- Backend valida email único, frontend no puede
- Arrays vacíos son válidos
- CV es opcional pero recomendado
- CORS: backend permite `http://localhost:3000`
