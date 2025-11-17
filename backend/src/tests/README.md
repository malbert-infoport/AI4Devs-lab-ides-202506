# Tests del Backend - API de Candidatos

## Estructura de Tests

```
src/tests/
├── candidates.api.test.ts          # Tests de integración del API
├── services/
│   ├── candidate.service.test.ts   # Tests unitarios del servicio de candidatos
│   └── validation.service.test.ts  # Tests unitarios del servicio de validación
└── README.md                        # Este archivo
```

## Tipos de Tests

### 1. Tests de Integración (API)
**Archivo**: `candidates.api.test.ts`

Estos tests verifican el endpoint completo POST `/api/candidates` incluyendo:
- Validación de entrada (express-validator)
- Manejo de errores
- Integración con la base de datos
- Respuestas HTTP correctas

**Casos de prueba**:
- ✅ Crear candidato con información básica (201)
- ✅ Crear candidato con información completa (201)
- ✅ Validación de campos requeridos (400)
- ✅ Validación de formato de email (400)
- ✅ Validación de formato de teléfono (400)
- ✅ Validación de lógica de fechas (400)
- ✅ Email duplicado (409)
- ✅ Subida de archivos (multipart/form-data)
- ✅ Estructura de respuesta correcta

### 2. Tests Unitarios (Services)

#### CandidateService
**Archivo**: `services/candidate.service.test.ts`

Tests del servicio principal de creación de candidatos:
- ✅ Crear candidatos con datos básicos
- ✅ Crear candidatos con educación
- ✅ Crear candidatos con experiencia laboral
- ✅ Múltiples entradas de educación
- ✅ Manejo de campos opcionales
- ✅ Detección de emails duplicados
- ✅ Validación de fechas

#### ValidationService
**Archivo**: `services/validation.service.test.ts`

Tests de las validaciones de lógica de negocio:
- ✅ Validación de email único
- ✅ Validación de rangos de fechas
- ✅ Validación de campo `isCurrent`
- ✅ Validación de fechas futuras
- ✅ Validación de arrays de educación
- ✅ Validación de arrays de experiencia laboral

## Ejecutar los Tests

### Todos los tests
```bash
npm test
```

### Tests con cobertura
```bash
npm test -- --coverage
```

### Tests en modo watch
```bash
npm test -- --watch
```

### Un archivo específico
```bash
npm test -- candidates.api.test
```

### Tests con verbose
```bash
npm test -- --verbose
```

## Configuración

Los tests utilizan:
- **Jest**: Framework de testing
- **Supertest**: Para tests de API HTTP
- **Prisma**: Cliente de base de datos
- **TypeScript**: Tipado estático

### Configuración de Jest
Ver archivo: `jest.config.js`

### Base de Datos para Tests
Los tests usan la misma base de datos configurada en `.env`. Cada test limpia las tablas antes de ejecutarse usando:

```typescript
beforeEach(async () => {
  await prisma.document.deleteMany();
  await prisma.workExperience.deleteMany();
  await prisma.education.deleteMany();
  await prisma.candidate.deleteMany();
});
```

## Resultados Esperados

Al ejecutar `npm test`, deberías ver algo como:

```
PASS  src/tests/candidates.api.test.ts
  POST /api/candidates
    Success cases
      ✓ should create a candidate with basic information (201) (XXX ms)
      ✓ should create a candidate with complete information (201) (XXX ms)
      ✓ should create a candidate with optional fields as null (XXX ms)
    Validation errors (400)
      ✓ should return 400 when firstName is missing (XXX ms)
      ✓ should return 400 when lastName is missing (XXX ms)
      ✓ should return 400 when email is missing (XXX ms)
      ✓ should return 400 when email format is invalid (XXX ms)
      ✓ should return 400 when phone format is invalid (XXX ms)
    Business logic validation errors (400)
      ✓ should return 400 when education end date is before start date (XXX ms)
      ✓ should return 400 when work experience end date is before start date (XXX ms)
      ✓ should return 400 when isCurrent is true but endDate is not null (XXX ms)
    Conflict errors (409)
      ✓ should return 409 when email already exists (XXX ms)
    File upload
      ✓ should accept multipart/form-data with file (XXX ms)
      ✓ should accept multipart/form-data with JSON arrays (XXX ms)
    Response structure
      ✓ should return properly formatted response with all fields (XXX ms)

PASS  src/tests/services/candidate.service.test.ts
  CandidateService
    createCandidate
      ✓ should create a candidate with basic information (XXX ms)
      ✓ should create a candidate with education (XXX ms)
      ✓ should create a candidate with work experience (XXX ms)
      ✓ should throw ConflictError when email is duplicated (XXX ms)
      ✓ should throw ValidationError when education dates are invalid (XXX ms)
      ✓ should throw ValidationError when work experience dates are invalid (XXX ms)
      ✓ should create candidate with multiple education entries (XXX ms)
      ✓ should handle optional fields correctly (XXX ms)

PASS  src/tests/services/validation.service.test.ts
  ValidationService
    validateUniqueEmail
      ✓ should not throw error when email is unique (XXX ms)
      ✓ should throw ConflictError when email already exists (XXX ms)
    validateDateRange
      ✓ should not throw error for valid date range (XXX ms)
      ✓ should throw error when end date is before start date (XXX ms)
      ✓ should throw error when isCurrent is true but endDate is not null (XXX ms)
      ✓ should throw error when isCurrent is false but endDate is null (XXX ms)
      ✓ should throw error when start date is in the future (XXX ms)
      ✓ should not throw error when isCurrent is true and endDate is null (XXX ms)
    validateEducationDates
      ✓ should not throw error for valid education dates (XXX ms)
      ✓ should throw error for invalid education dates (XXX ms)
      ✓ should validate multiple education entries (XXX ms)
    validateWorkExperienceDates
      ✓ should not throw error for valid work experience dates (XXX ms)
      ✓ should throw error for invalid work experience dates (XXX ms)
      ✓ should include context in error message (XXX ms)

Test Suites: 3 passed, 3 total
Tests:       39 passed, 39 total
Snapshots:   0 total
Time:        X.XXXs
```

## Cobertura de Tests

Para ver un reporte de cobertura completo:

```bash
npm test -- --coverage
```

Esto generará un reporte en la carpeta `coverage/` que puedes abrir en tu navegador:

```bash
# Windows
start coverage/lcov-report/index.html

# Linux/Mac
open coverage/lcov-report/index.html
```

## Troubleshooting

### Error: Port already in use
Si el servidor está corriendo en puerto 3010, los tests pueden fallar. Detén el servidor antes de ejecutar los tests.

### Error: Database connection
Asegúrate de que PostgreSQL está corriendo y que las variables de entorno en `.env` son correctas.

### Tests muy lentos
Los tests de integración con base de datos pueden ser lentos. Considera usar una base de datos de prueba separada o mocks para tests más rápidos.

## Mejores Prácticas

1. **Limpieza**: Los tests limpian la base de datos antes de cada ejecución
2. **Aislamiento**: Cada test es independiente
3. **Descriptivos**: Los nombres de tests describen claramente qué se está probando
4. **Cobertura**: Apuntar a >80% de cobertura de código
5. **Fast Feedback**: Tests rápidos para feedback inmediato

## Próximos Tests a Implementar

- [ ] Tests para FileService
- [ ] Tests para middleware de validación
- [ ] Tests para middleware de upload
- [ ] Tests para error handler
- [ ] Tests de performance
- [ ] Tests de carga (load testing)
