# DOC002 - Documentación API Backend: Añadir Candidato al Sistema

## Información del Documento
- **Proyecto**: LTI (Labor Talent Intelligence) - Sistema ATS
- **Historia de Usuario**: HU001 - Añadir Candidato al Sistema
- **Audiencia**: Desarrolladores Frontend
- **API Base URL**: `http://localhost:3010`
- **Versión**: 1.0
- **Fecha**: 16 de Noviembre de 2025
- **Estado**: ✅ Implementado y Probado

---

## 📋 Tabla de Contenidos

1. [Resumen Ejecutivo](#resumen-ejecutivo)
2. [Configuración Inicial](#configuración-inicial)
3. [Endpoint: Crear Candidato](#endpoint-crear-candidato)
4. [Modelos de Datos](#modelos-de-datos)
5. [Ejemplos de Uso](#ejemplos-de-uso)
6. [Manejo de Errores](#manejo-de-errores)
7. [Validaciones](#validaciones)
8. [Subida de Archivos](#subida-de-archivos)
9. [Testing y Debugging](#testing-y-debugging)
10. [FAQ y Troubleshooting](#faq-y-troubleshooting)

---

## 1. Resumen Ejecutivo

Esta documentación describe el API REST para crear candidatos en el sistema ATS. El endpoint permite crear un candidato con información personal, educación, experiencia laboral y opcionalmente un CV en formato PDF o DOCX.

### Características Principales
- ✅ Creación de candidatos con validación completa
- ✅ Soporte para educación múltiple
- ✅ Soporte para experiencia laboral múltiple
- ✅ Subida de CV (PDF/DOCX, máx 10MB)
- ✅ Validación de email único
- ✅ Validación de fechas lógicas
- ✅ Transacciones atómicas (todo o nada)
- ✅ Respuestas JSON estructuradas
- ✅ Códigos de estado HTTP semánticos

### Stack Tecnológico Backend
- Node.js + TypeScript
- Express 4.19.2
- PostgreSQL con Prisma ORM
- Puerto: 3010

---

## 2. Configuración Inicial

### URL Base del API
```
http://localhost:3010
```

### Headers Requeridos

**Para JSON:**
```http
Content-Type: application/json
```

**Para Multipart (con archivo):**
```http
Content-Type: multipart/form-data
```

### CORS
El API tiene CORS habilitado para:
- **Origin**: `http://localhost:3000` (configurable en backend)
- **Methods**: GET, POST, PUT, DELETE, OPTIONS
- **Headers**: Content-Type, Authorization

---

## 3. Endpoint: Crear Candidato

### Información Básica

```
POST /api/candidates
```

**Descripción**: Crea un nuevo candidato en el sistema con toda su información.

**Content-Type**: `application/json` o `multipart/form-data`

**Autenticación**: No requerida (por ahora)

### Request Body (JSON)

```json
{
  "firstName": "string (required, 2-100 chars)",
  "lastName": "string (required, 2-100 chars)",
  "email": "string (required, valid email, unique)",
  "phone": "string (optional, international format)",
  "address": "string (optional, max 500 chars)",
  "education": [
    {
      "institution": "string (required, max 255 chars)",
      "degree": "string (required, max 150 chars)",
      "fieldOfStudy": "string (optional, max 150 chars)",
      "startDate": "string (required, ISO 8601 date)",
      "endDate": "string (optional, ISO 8601 date)",
      "isCurrent": "boolean (required)"
    }
  ],
  "workExperience": [
    {
      "company": "string (required, max 255 chars)",
      "position": "string (required, max 150 chars)",
      "description": "string (optional)",
      "startDate": "string (required, ISO 8601 date)",
      "endDate": "string (optional, ISO 8601 date)",
      "isCurrent": "boolean (required)"
    }
  ]
}
```

### Response (201 Created)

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

---

## 4. Modelos de Datos

### Candidate (Principal)

| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| `id` | number | Auto | ID único del candidato |
| `firstName` | string | ✅ | Nombre (2-100 caracteres, solo letras) |
| `lastName` | string | ✅ | Apellido (2-100 caracteres) |
| `email` | string | ✅ | Email (formato válido, único en sistema) |
| `phone` | string | ❌ | Teléfono (formato internacional: +34612345678) |
| `address` | string | ❌ | Dirección (máx 500 caracteres) |
| `createdAt` | string | Auto | Fecha de creación (ISO 8601) |
| `updatedAt` | string | Auto | Fecha de última actualización (ISO 8601) |

### Education (Educación)

| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| `id` | number | Auto | ID único de la entrada |
| `institution` | string | ✅ | Institución educativa (máx 255 caracteres) |
| `degree` | string | ✅ | Título obtenido (máx 150 caracteres) |
| `fieldOfStudy` | string | ❌ | Campo de estudio (máx 150 caracteres) |
| `startDate` | string | ✅ | Fecha de inicio (ISO 8601: "YYYY-MM-DD") |
| `endDate` | string | ❌ | Fecha de fin (ISO 8601, null si isCurrent=true) |
| `isCurrent` | boolean | ✅ | Si está actualmente estudiando |

**Reglas de Validación**:
- Si `isCurrent = true`, entonces `endDate` debe ser `null`
- Si `isCurrent = false`, entonces `endDate` es obligatorio
- `startDate` debe ser anterior a `endDate`
- `startDate` no puede ser fecha futura

### WorkExperience (Experiencia Laboral)

| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| `id` | number | Auto | ID único de la entrada |
| `company` | string | ✅ | Nombre de la empresa (máx 255 caracteres) |
| `position` | string | ✅ | Cargo/Posición (máx 150 caracteres) |
| `description` | string | ❌ | Descripción de responsabilidades |
| `startDate` | string | ✅ | Fecha de inicio (ISO 8601: "YYYY-MM-DD") |
| `endDate` | string | ❌ | Fecha de fin (ISO 8601, null si isCurrent=true) |
| `isCurrent` | boolean | ✅ | Si está actualmente trabajando |

**Reglas de Validación**:
- Si `isCurrent = true`, entonces `endDate` debe ser `null`
- Si `isCurrent = false`, entonces `endDate` es obligatorio
- `startDate` debe ser anterior a `endDate`
- `startDate` no puede ser fecha futura

### Document (Documento/CV)

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | number | ID único del documento |
| `fileName` | string | Nombre original del archivo |
| `fileType` | string | MIME type (application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document) |
| `fileSize` | number | Tamaño en bytes |
| `documentType` | string | Tipo de documento: "CV", "COVER_LETTER", "CERTIFICATE", "OTHER" |
| `uploadedAt` | string | Fecha de subida (ISO 8601) |

---

## 5. Ejemplos de Uso

### 5.1 Ejemplo Básico (Solo campos requeridos)

**Request:**
```javascript
fetch('http://localhost:3010/api/candidates', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    firstName: 'María',
    lastName: 'García López',
    email: 'maria.garcia@example.com'
  })
})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error('Error:', error));
```

**Response:**
```json
{
  "id": 1,
  "firstName": "María",
  "lastName": "García López",
  "email": "maria.garcia@example.com",
  "phone": null,
  "address": null,
  "education": [],
  "workExperience": [],
  "documents": [],
  "createdAt": "2025-11-16T22:30:00.000Z",
  "updatedAt": "2025-11-16T22:30:00.000Z"
}
```

### 5.2 Ejemplo Completo (Con toda la información)

**Request:**
```javascript
const candidateData = {
  firstName: "Juan",
  lastName: "Pérez García",
  email: "juan.perez@example.com",
  phone: "+34612345678",
  address: "Calle Principal 123, Madrid",
  education: [
    {
      institution: "Universidad Complutense de Madrid",
      degree: "Ingeniería Informática",
      fieldOfStudy: "Software",
      startDate: "2015-09-01",
      endDate: "2019-06-30",
      isCurrent: false
    },
    {
      institution: "Universidad Politécnica de Madrid",
      degree: "Máster en Inteligencia Artificial",
      startDate: "2019-09-01",
      isCurrent: true
    }
  ],
  workExperience: [
    {
      company: "Tech Solutions S.L.",
      position: "Backend Developer",
      description: "Desarrollo de APIs REST con Node.js y TypeScript",
      startDate: "2019-07-01",
      isCurrent: true
    }
  ]
};

fetch('http://localhost:3010/api/candidates', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(candidateData)
})
.then(response => {
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
})
.then(data => {
  console.log('Candidato creado:', data);
})
.catch(error => {
  console.error('Error:', error);
});
```

### 5.3 Ejemplo con Subida de CV (Multipart Form Data)

**HTML Form:**
```html
<form id="candidateForm" enctype="multipart/form-data">
  <input type="text" name="firstName" required />
  <input type="text" name="lastName" required />
  <input type="email" name="email" required />
  <input type="tel" name="phone" />
  <input type="file" name="cvFile" accept=".pdf,.docx" />
  <button type="submit">Crear Candidato</button>
</form>
```

**JavaScript:**
```javascript
document.getElementById('candidateForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = new FormData();
  formData.append('firstName', 'Juan');
  formData.append('lastName', 'Pérez');
  formData.append('email', 'juan.perez@example.com');
  formData.append('phone', '+34612345678');
  
  // Para arrays, convertir a JSON string
  const education = [
    {
      institution: "Universidad Complutense",
      degree: "Ingeniería",
      startDate: "2015-09-01",
      endDate: "2019-06-30",
      isCurrent: false
    }
  ];
  formData.append('education', JSON.stringify(education));
  
  // Agregar archivo CV
  const fileInput = document.querySelector('input[type="file"]');
  if (fileInput.files[0]) {
    formData.append('cvFile', fileInput.files[0]);
  }
  
  try {
    const response = await fetch('http://localhost:3010/api/candidates', {
      method: 'POST',
      body: formData // No incluir Content-Type, el navegador lo configura automáticamente
    });
    
    if (!response.ok) {
      const error = await response.json();
      console.error('Error:', error);
      return;
    }
    
    const data = await response.json();
    console.log('Candidato creado con CV:', data);
  } catch (error) {
    console.error('Error de red:', error);
  }
});
```

### 5.4 Ejemplo con React

**Componente con React + TypeScript:**
```typescript
import React, { useState } from 'react';

interface CandidateFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  education?: Array<{
    institution: string;
    degree: string;
    fieldOfStudy?: string;
    startDate: string;
    endDate?: string;
    isCurrent: boolean;
  }>;
  workExperience?: Array<{
    company: string;
    position: string;
    description?: string;
    startDate: string;
    endDate?: string;
    isCurrent: boolean;
  }>;
}

const CandidateForm: React.FC = () => {
  const [formData, setFormData] = useState<CandidateFormData>({
    firstName: '',
    lastName: '',
    email: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:3010/api/candidates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al crear candidato');
      }

      const data = await response.json();
      console.log('Candidato creado:', data);
      // Resetear formulario o redirigir
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}
      
      <input
        type="text"
        placeholder="Nombre"
        value={formData.firstName}
        onChange={(e) => setFormData({...formData, firstName: e.target.value})}
        required
      />
      
      <input
        type="text"
        placeholder="Apellido"
        value={formData.lastName}
        onChange={(e) => setFormData({...formData, lastName: e.target.value})}
        required
      />
      
      <input
        type="email"
        placeholder="Email"
        value={formData.email}
        onChange={(e) => setFormData({...formData, email: e.target.value})}
        required
      />
      
      <button type="submit" disabled={loading}>
        {loading ? 'Creando...' : 'Crear Candidato'}
      </button>
    </form>
  );
};

export default CandidateForm;
```

### 5.5 Ejemplo con Axios

```javascript
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3010';

// Crear candidato
async function createCandidate(candidateData) {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/candidates`,
      candidateData,
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
    
    return response.data;
  } catch (error) {
    if (error.response) {
      // El servidor respondió con un código de error
      console.error('Error del servidor:', error.response.data);
      throw new Error(error.response.data.message);
    } else if (error.request) {
      // La petición se hizo pero no hubo respuesta
      console.error('No hay respuesta del servidor');
      throw new Error('No se puede conectar con el servidor');
    } else {
      // Algo pasó al configurar la petición
      console.error('Error:', error.message);
      throw error;
    }
  }
}

// Uso
createCandidate({
  firstName: 'Ana',
  lastName: 'Martínez',
  email: 'ana.martinez@example.com'
})
.then(data => console.log('Candidato creado:', data))
.catch(error => console.error('Error:', error));
```

---

## 6. Manejo de Errores

El API utiliza códigos de estado HTTP estándar y devuelve respuestas JSON estructuradas para todos los errores.

### Estructura de Error

```json
{
  "error": "Nombre del Error",
  "message": "Descripción del error",
  "statusCode": 400,
  "details": [
    {
      "field": "email",
      "message": "Email debe tener un formato válido"
    }
  ],
  "timestamp": "2025-11-16T22:30:00.000Z",
  "path": "/api/candidates"
}
```

### Códigos de Estado HTTP

| Código | Nombre | Descripción | Cuándo Ocurre |
|--------|--------|-------------|---------------|
| 201 | Created | Candidato creado exitosamente | Todo OK |
| 400 | Bad Request | Error de validación | Campos faltantes o inválidos |
| 409 | Conflict | Conflicto de datos | Email duplicado |
| 500 | Internal Server Error | Error del servidor | Error no manejado |

### 6.1 Error 400 - Bad Request (Validación)

**Causa**: Datos de entrada inválidos o faltantes.

**Ejemplo de Response:**
```json
{
  "error": "Validation Error",
  "message": "Los datos proporcionados no son válidos",
  "statusCode": 400,
  "details": [
    {
      "field": "firstName",
      "message": "Nombre es obligatorio"
    },
    {
      "field": "email",
      "message": "Email debe tener un formato válido"
    },
    {
      "field": "phone",
      "message": "Teléfono debe tener formato internacional (ej: +34612345678)"
    }
  ],
  "timestamp": "2025-11-16T22:30:00.000Z",
  "path": "/api/candidates"
}
```

**Manejo en Frontend:**
```javascript
fetch('http://localhost:3010/api/candidates', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(candidateData)
})
.then(async (response) => {
  if (response.status === 400) {
    const error = await response.json();
    
    // Mostrar errores por campo
    error.details.forEach(detail => {
      console.error(`Campo ${detail.field}: ${detail.message}`);
      // Aquí puedes actualizar el estado de tu formulario para mostrar errores
    });
    
    return;
  }
  
  return response.json();
})
.then(data => {
  if (data) {
    console.log('Candidato creado:', data);
  }
});
```

### 6.2 Error 400 - Validación de Lógica de Negocio

**Causa**: Fechas inválidas o lógica de negocio violada.

**Ejemplo - Fecha de fin antes de fecha de inicio:**
```json
{
  "error": "ValidationError",
  "message": "Educación 1: La fecha de inicio no puede ser posterior a la fecha de fin",
  "statusCode": 400,
  "timestamp": "2025-11-16T22:30:00.000Z",
  "path": "/api/candidates"
}
```

**Ejemplo - isCurrent inconsistente:**
```json
{
  "error": "ValidationError",
  "message": "Educación 1: Si está actualmente cursando/trabajando, la fecha de fin debe ser null",
  "statusCode": 400,
  "timestamp": "2025-11-16T22:30:00.000Z",
  "path": "/api/candidates"
}
```

### 6.3 Error 409 - Conflict (Email Duplicado)

**Causa**: Intentar crear un candidato con un email que ya existe en el sistema.

**Response:**
```json
{
  "error": "ConflictError",
  "message": "El email juan.perez@example.com ya está registrado",
  "statusCode": 409,
  "timestamp": "2025-11-16T22:30:00.000Z",
  "path": "/api/candidates"
}
```

**Manejo en Frontend:**
```javascript
try {
  const response = await fetch('http://localhost:3010/api/candidates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(candidateData)
  });
  
  if (response.status === 409) {
    const error = await response.json();
    alert('Este email ya está registrado. Por favor, usa otro email.');
    return;
  }
  
  const data = await response.json();
  console.log('Candidato creado:', data);
} catch (error) {
  console.error('Error de red:', error);
}
```

### 6.4 Error 500 - Internal Server Error

**Causa**: Error no manejado en el servidor.

**Response:**
```json
{
  "error": "Internal Server Error",
  "message": "Ocurrió un error al procesar la solicitud",
  "statusCode": 500,
  "timestamp": "2025-11-16T22:30:00.000Z",
  "path": "/api/candidates"
}
```

**Manejo en Frontend:**
```javascript
if (response.status === 500) {
  console.error('Error del servidor. Por favor, inténtelo más tarde.');
  // Mostrar mensaje de error genérico al usuario
  // Considerar reintentar la petición
}
```

---

## 7. Validaciones

### 7.1 Validaciones de Campos

| Campo | Validaciones |
|-------|-------------|
| `firstName` | • Obligatorio<br>• 2-100 caracteres<br>• Solo letras y espacios |
| `lastName` | • Obligatorio<br>• 2-100 caracteres |
| `email` | • Obligatorio<br>• Formato válido (user@domain.com)<br>• Único en el sistema<br>• Máx 255 caracteres |
| `phone` | • Opcional<br>• Formato internacional (+34612345678)<br>• Máx 20 caracteres |
| `address` | • Opcional<br>• Máx 500 caracteres |

### 7.2 Validaciones de Educación

| Campo | Validaciones |
|-------|-------------|
| `institution` | • Obligatorio<br>• Máx 255 caracteres |
| `degree` | • Obligatorio<br>• Máx 150 caracteres |
| `fieldOfStudy` | • Opcional<br>• Máx 150 caracteres |
| `startDate` | • Obligatorio<br>• Formato ISO 8601 (YYYY-MM-DD)<br>• No puede ser futura |
| `endDate` | • Opcional (obligatorio si isCurrent=false)<br>• Formato ISO 8601<br>• Debe ser posterior a startDate |
| `isCurrent` | • Obligatorio<br>• Boolean<br>• Si true, endDate debe ser null |

### 7.3 Validaciones de Experiencia Laboral

| Campo | Validaciones |
|-------|-------------|
| `company` | • Obligatorio<br>• Máx 255 caracteres |
| `position` | • Obligatorio<br>• Máx 150 caracteres |
| `description` | • Opcional<br>• Sin límite de caracteres |
| `startDate` | • Obligatorio<br>• Formato ISO 8601 (YYYY-MM-DD)<br>• No puede ser futura |
| `endDate` | • Opcional (obligatorio si isCurrent=false)<br>• Formato ISO 8601<br>• Debe ser posterior a startDate |
| `isCurrent` | • Obligatorio<br>• Boolean<br>• Si true, endDate debe ser null |

### 7.4 Ejemplos de Validación en Frontend

**Validar Email:**
```javascript
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Uso
if (!validateEmail(formData.email)) {
  setError('El email no tiene un formato válido');
}
```

**Validar Teléfono:**
```javascript
function validatePhone(phone) {
  // Formato internacional: + seguido de 1-3 dígitos de país y 6-14 dígitos
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  return phoneRegex.test(phone);
}
```

**Validar Fechas:**
```javascript
function validateDateRange(startDate, endDate, isCurrent) {
  if (isCurrent && endDate) {
    return {
      valid: false,
      message: 'Si está actualmente trabajando/estudiando, no debe tener fecha de fin'
    };
  }
  
  if (!isCurrent && !endDate) {
    return {
      valid: false,
      message: 'La fecha de fin es obligatoria si no está actualmente trabajando/estudiando'
    };
  }
  
  if (endDate && new Date(startDate) > new Date(endDate)) {
    return {
      valid: false,
      message: 'La fecha de inicio no puede ser posterior a la fecha de fin'
    };
  }
  
  if (new Date(startDate) > new Date()) {
    return {
      valid: false,
      message: 'La fecha de inicio no puede ser futura'
    };
  }
  
  return { valid: true };
}
```

---

## 8. Subida de Archivos

### 8.1 Configuración de Archivo CV

**Tipos Permitidos:**
- PDF (`.pdf` - `application/pdf`)
- DOCX (`.docx` - `application/vnd.openxmlformats-officedocument.wordprocessingml.document`)

**Tamaño Máximo:** 10 MB (10,485,760 bytes)

**Campo de Formulario:** `cvFile`

### 8.2 Subida con FormData (Vanilla JavaScript)

```javascript
async function uploadCandidateWithCV(candidateData, cvFile) {
  const formData = new FormData();
  
  // Campos básicos
  formData.append('firstName', candidateData.firstName);
  formData.append('lastName', candidateData.lastName);
  formData.append('email', candidateData.email);
  
  if (candidateData.phone) {
    formData.append('phone', candidateData.phone);
  }
  
  if (candidateData.address) {
    formData.append('address', candidateData.address);
  }
  
  // Arrays como JSON strings
  if (candidateData.education && candidateData.education.length > 0) {
    formData.append('education', JSON.stringify(candidateData.education));
  }
  
  if (candidateData.workExperience && candidateData.workExperience.length > 0) {
    formData.append('workExperience', JSON.stringify(candidateData.workExperience));
  }
  
  // Archivo CV
  if (cvFile) {
    formData.append('cvFile', cvFile);
  }
  
  const response = await fetch('http://localhost:3010/api/candidates', {
    method: 'POST',
    body: formData
    // NO incluir Content-Type header, el navegador lo configura automáticamente
  });
  
  return response.json();
}

// Uso con input file
const fileInput = document.querySelector('#cvInput');
const cvFile = fileInput.files[0];

uploadCandidateWithCV(candidateData, cvFile)
  .then(data => console.log('Candidato creado:', data))
  .catch(error => console.error('Error:', error));
```

### 8.3 Validación de Archivo en Frontend

```javascript
function validateCVFile(file) {
  const errors = [];
  
  // Validar que existe
  if (!file) {
    return { valid: false, errors: ['No se seleccionó ningún archivo'] };
  }
  
  // Validar tipo
  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  
  if (!allowedTypes.includes(file.type)) {
    errors.push('Solo se permiten archivos PDF o DOCX');
  }
  
  // Validar tamaño (10 MB)
  const maxSize = 10 * 1024 * 1024; // 10 MB en bytes
  if (file.size > maxSize) {
    errors.push(`El archivo es demasiado grande (${(file.size / 1024 / 1024).toFixed(2)} MB). Máximo permitido: 10 MB`);
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

// Uso
const fileInput = document.querySelector('#cvInput');
fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  const validation = validateCVFile(file);
  
  if (!validation.valid) {
    alert(validation.errors.join('\n'));
    fileInput.value = ''; // Limpiar input
  }
});
```

### 8.4 Componente React para Subida de CV

```typescript
import React, { useState } from 'react';

interface CVUploadProps {
  onFileSelect: (file: File | null) => void;
}

const CVUpload: React.FC<CVUploadProps> = ({ onFileSelect }) => {
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setError(null);

    if (!file) {
      setFileName(null);
      onFileSelect(null);
      return;
    }

    // Validar tipo
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (!allowedTypes.includes(file.type)) {
      setError('Solo se permiten archivos PDF o DOCX');
      e.target.value = '';
      return;
    }

    // Validar tamaño
    const maxSize = 10 * 1024 * 1024; // 10 MB
    if (file.size > maxSize) {
      setError(`El archivo es demasiado grande (${(file.size / 1024 / 1024).toFixed(2)} MB). Máximo: 10 MB`);
      e.target.value = '';
      return;
    }

    setFileName(file.name);
    onFileSelect(file);
  };

  return (
    <div className="cv-upload">
      <label htmlFor="cvFile">
        Subir CV (PDF o DOCX, máx 10 MB)
      </label>
      <input
        type="file"
        id="cvFile"
        name="cvFile"
        accept=".pdf,.docx"
        onChange={handleFileChange}
      />
      {fileName && <p className="file-name">Archivo: {fileName}</p>}
      {error && <p className="error">{error}</p>}
    </div>
  );
};

export default CVUpload;
```

### 8.5 Errores de Subida de Archivo

**Error: Tipo de archivo no permitido**
```json
{
  "error": "Upload Error",
  "message": "Tipo de archivo no permitido. Solo se aceptan PDF y DOCX",
  "statusCode": 400,
  "timestamp": "2025-11-16T22:30:00.000Z",
  "path": "/api/candidates"
}
```

**Error: Archivo demasiado grande**
```json
{
  "error": "File Too Large",
  "message": "El archivo no puede exceder 10 MB",
  "statusCode": 400,
  "timestamp": "2025-11-16T22:30:00.000Z",
  "path": "/api/candidates"
}
```

---

## 9. Testing y Debugging

### 9.1 Probar el API con cURL

**Candidato básico:**
```bash
curl -X POST http://localhost:3010/api/candidates \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com"
  }'
```

**Candidato completo:**
```bash
curl -X POST http://localhost:3010/api/candidates \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Juan",
    "lastName": "Pérez",
    "email": "juan@example.com",
    "phone": "+34612345678",
    "education": [
      {
        "institution": "Universidad Test",
        "degree": "Ingeniería",
        "startDate": "2015-09-01",
        "endDate": "2019-06-30",
        "isCurrent": false
      }
    ]
  }'
```

### 9.2 Probar con Postman

**Configuración:**
1. Method: `POST`
2. URL: `http://localhost:3010/api/candidates`
3. Headers:
   - `Content-Type`: `application/json`
4. Body: Seleccionar `raw` y `JSON`

**Body de ejemplo:**
```json
{
  "firstName": "María",
  "lastName": "García",
  "email": "maria@example.com",
  "phone": "+34600123456",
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
      "company": "TechCorp",
      "position": "Developer",
      "startDate": "2019-07-01",
      "isCurrent": true
    }
  ]
}
```

**Para probar con archivo:**
1. Body: Seleccionar `form-data`
2. Agregar campos:
   - `firstName`: Text - "Juan"
   - `lastName`: Text - "Pérez"
   - `email`: Text - "juan@test.com"
   - `education`: Text - `[{"institution":"Test","degree":"Test","startDate":"2015-09-01","endDate":"2019-06-30","isCurrent":false}]`
   - `cvFile`: File - Seleccionar archivo PDF o DOCX

### 9.3 Debugging con Console.log

```javascript
// Log de request
console.log('Enviando candidato:', JSON.stringify(candidateData, null, 2));

// Log de response completa
fetch('http://localhost:3010/api/candidates', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(candidateData)
})
.then(async (response) => {
  console.log('Status:', response.status);
  console.log('Headers:', response.headers);
  
  const data = await response.json();
  console.log('Response body:', data);
  
  return data;
});

// Log de errores detallados
.catch(error => {
  console.error('Error tipo:', error.name);
  console.error('Error mensaje:', error.message);
  console.error('Error stack:', error.stack);
});
```

### 9.4 Network Tab en DevTools

Para debugging avanzado:

1. Abrir DevTools (F12)
2. Ir a la pestaña "Network"
3. Filtrar por "Fetch/XHR"
4. Hacer la petición
5. Click en la petición para ver:
   - **Headers**: Request y Response headers
   - **Payload**: Datos enviados
   - **Response**: Datos recibidos
   - **Timing**: Tiempo de respuesta

### 9.5 Swagger UI (Documentación Interactiva)

Acceder a: `http://localhost:3010/api-docs`

La interfaz Swagger UI permite:
- Ver toda la documentación del API
- Probar endpoints directamente desde el navegador
- Ver esquemas de datos
- Ver ejemplos de requests y responses

---

## 10. FAQ y Troubleshooting

### 10.1 Preguntas Frecuentes

**Q: ¿Puedo enviar arrays vacíos para education y workExperience?**
A: Sí, o puedes omitir completamente esos campos. El backend los tratará como arrays vacíos.

**Q: ¿El email es case-sensitive?**
A: No, el backend normaliza los emails a minúsculas antes de guardarlos.

**Q: ¿Puedo actualizar un candidato después de crearlo?**
A: Por ahora, el API solo soporta creación (POST). Los endpoints de actualización (PUT/PATCH) se implementarán posteriormente.

**Q: ¿Qué pasa si envío un campo que no existe en el schema?**
A: El backend ignora campos adicionales que no están en el schema.

**Q: ¿Puedo subir múltiples CVs?**
A: Por ahora, solo se puede subir un CV por candidato. Para múltiples documentos, se necesitará un endpoint adicional.

**Q: ¿Los datos se guardan en transacción?**
A: Sí, toda la creación del candidato (incluidos educación, experiencia y CV) se hace en una transacción atómica. Si algo falla, nada se guarda.

**Q: ¿Qué pasa con los archivos si la transacción falla?**
A: Si la transacción de base de datos falla después de subir el archivo, el archivo queda huérfano en el servidor. Esto se limpiará en futuras versiones con un job de limpieza.

### 10.2 Errores Comunes

**Error: CORS**
```
Access to fetch at 'http://localhost:3010/api/candidates' from origin 'http://localhost:3001' 
has been blocked by CORS policy
```

**Solución**: 
- Asegúrate de que el frontend corre en `http://localhost:3000`
- Si usas otro puerto, contacta al equipo backend para agregarlo a la configuración CORS

**Error: Network Request Failed**
```
TypeError: Failed to fetch
```

**Soluciones**:
1. Verifica que el backend está corriendo (`http://localhost:3010`)
2. Verifica la URL (debe incluir `http://`)
3. Revisa la consola del navegador para más detalles

**Error: Unexpected token in JSON**
```
SyntaxError: Unexpected token < in JSON at position 0
```

**Solución**: 
- El servidor está retornando HTML en lugar de JSON (probablemente un error 404)
- Verifica que la URL es correcta: `/api/candidates` (con `/api/`)

**Error: 400 sin detalles**
```json
{
  "error": "Bad Request",
  "message": "Invalid JSON"
}
```

**Solución**:
- Verifica que el JSON está bien formado (usa JSONLint.com)
- Asegúrate de incluir el header `Content-Type: application/json`

### 10.3 Validación de Conexión

**Verificar que el backend está corriendo:**
```javascript
fetch('http://localhost:3010/')
  .then(response => response.text())
  .then(data => console.log('Backend responde:', data))
  .catch(error => console.error('Backend no disponible:', error));
```

Debería retornar: `"Hola LTI!"`

### 10.4 Ejemplos de Datos de Prueba

**Candidato mínimo válido:**
```json
{
  "firstName": "Test",
  "lastName": "User",
  "email": "test1@example.com"
}
```

**Candidato con educación actual:**
```json
{
  "firstName": "Student",
  "lastName": "Active",
  "email": "student@example.com",
  "education": [
    {
      "institution": "Universidad Test",
      "degree": "Máster en IA",
      "startDate": "2023-09-01",
      "isCurrent": true
    }
  ]
}
```

**Candidato con trabajo actual:**
```json
{
  "firstName": "Worker",
  "lastName": "Employed",
  "email": "worker@example.com",
  "workExperience": [
    {
      "company": "TechCorp",
      "position": "Senior Developer",
      "description": "Desarrollo de aplicaciones web",
      "startDate": "2020-01-15",
      "isCurrent": true
    }
  ]
}
```

### 10.5 Checklist de Integración

Antes de empezar a desarrollar el frontend, verifica:

- [ ] Backend está corriendo en `http://localhost:3010`
- [ ] Puedes acceder a `http://localhost:3010/` y ver "Hola LTI!"
- [ ] Puedes acceder a Swagger UI en `http://localhost:3010/api-docs`
- [ ] PostgreSQL está corriendo
- [ ] Has probado crear un candidato simple con Postman/cURL
- [ ] Has probado crear un candidato con educación
- [ ] Has probado crear un candidato con experiencia laboral
- [ ] Has probado la validación (enviar datos inválidos)
- [ ] Has probado el manejo de email duplicado
- [ ] Has probado subir un archivo CV

### 10.6 Contacto y Soporte

Para dudas o problemas con la integración:

- **Revisar logs del backend**: El servidor imprime errores detallados en la consola
- **Swagger UI**: `http://localhost:3010/api-docs` para probar endpoints
- **Tests automatizados**: El backend tiene 39 tests que validan toda la funcionalidad
- **Repositorio**: Revisar el código en `backend/src/`

---

## 📚 Recursos Adicionales

### Documentación Relacionada
- **SPEC002**: Especificaciones técnicas completas del backend
- **DOC001**: Documentación de la base de datos (para entender el modelo de datos)
- **HU001**: Historia de usuario original

### Herramientas Útiles
- **Postman**: https://www.postman.com/downloads/
- **JSON Lint**: https://jsonlint.com/ (validar JSON)
- **Swagger UI**: http://localhost:3010/api-docs

### Ejemplos de Código Completo
Todos los ejemplos de este documento están disponibles en:
- `backend/src/tests/candidates.api.test.ts` - Tests de integración con ejemplos reales
- `backend/API_TEST.md` - Ejemplos adicionales con cURL
- `backend/test-api.ps1` - Script PowerShell de prueba

---

## 📝 Changelog

| Versión | Fecha | Cambios |
|---------|-------|---------|
| 1.0 | 2025-11-16 | Versión inicial - Endpoint POST /api/candidates implementado y documentado |

---

**Documento generado para**: Desarrolladores Frontend  
**Última actualización**: 16 de Noviembre de 2025  
**Estado**: ✅ Implementado y Verificado  
**Autor**: Backend Node.js Expert Agent
