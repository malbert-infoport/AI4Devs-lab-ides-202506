# Frontend Tests - HU001

Documentación completa de la suite de tests para el frontend de la aplicación de candidatos.

## 📁 Estructura de Tests

```
frontend/src/
├── __tests__/
│   ├── setup.ts                          # Configuración global
│   └── README.md                         # Esta documentación
├── utils/__tests__/
│   └── validation.utils.test.ts          # 18 tests de validación
├── hooks/__tests__/
│   ├── useAddCandidateForm.test.tsx      # 12 tests del hook principal
│   └── useDynamicFields.test.tsx         # 8 tests del hook de arrays
├── api/__tests__/
│   └── candidates.api.test.ts            # 7 tests del API client
└── components/__tests__/
    ├── common/
    │   ├── Input.test.tsx                # 6 tests
    │   ├── Button.test.tsx               # 7 tests
    │   ├── FileUpload.test.tsx           # 6 tests
    │   └── ErrorMessage.test.tsx         # 3 tests
    ├── candidates/
    │   ├── PersonalInfoSection.test.tsx  # 6 tests
    │   └── EducationSection.test.tsx     # 8 tests
    └── AddCandidateForm.test.tsx         # 10 tests (integración)
```

## 🚀 Ejecutar Tests

### Comandos Básicos

```bash
# Ejecutar todos los tests
npm test

# Ejecutar con cobertura
npm test -- --coverage

# Modo watch (desarrollo)
npm test -- --watch

# Ejecutar un archivo específico
npm test -- validation.utils.test

# Ejecutar tests con verbose
npm test -- --verbose

# Ejecutar sin watch (CI/CD)
npm test -- --watchAll=false
```

### Filtrar Tests

```bash
# Solo tests de hooks
npm test -- hooks

# Solo tests de componentes
npm test -- components

# Solo tests de utils
npm test -- utils

# Por nombre de test
npm test -- -t "should validate email"
```

## 📊 Cobertura de Tests

### Por Categoría

| Categoría | Archivos | Tests | Cobertura |
|-----------|----------|-------|-----------|
| Utils | 1 | 18 | Validaciones completas |
| Hooks | 2 | 20 | Estado y lógica |
| API | 1 | 7 | Requests y errores |
| Components | 7 | 36 | UI y eventos |
| Integration | 1 | 10 | End-to-end |
| **TOTAL** | **12** | **91** | **Completa** |

### Áreas Cubiertas

#### ✅ Validation Utils (18 tests)
- `validateEmail`: Formato válido/inválido, requerido
- `validateFirstName`: Letras, longitud, requerido
- `validateLastName`: Letras, longitud, requerido
- `validatePhone`: Formato internacional, opcional
- `validateAddress`: Campo opcional
- `validateDateRange`: Fechas futuras, orden, isCurrent
- `validateEducationItem`: Campos requeridos, fechas
- `validateWorkExperienceItem`: Campos requeridos, fechas
- `validateCVFile`: Tipo PDF/DOCX, tamaño max 10MB
- `validateCandidateForm`: Validación completa del formulario

#### ✅ Custom Hooks (20 tests)
**useAddCandidateForm (12 tests)**:
- Inicialización con valores por defecto
- Actualización de campos individuales
- Actualización de arrays (education, workExperience)
- Set CV file
- Validación del formulario
- Submit exitoso sin CV
- Submit exitoso con CV
- Manejo de errores de validación
- Manejo de errores de API (400, 409, 500, 0)
- Reset del formulario
- Transformación a DTO

**useDynamicFields (8 tests)**:
- Inicialización vacía
- Inicialización con items
- Agregar item
- Eliminar item por índice
- Actualizar item por índice
- Reset a valores iniciales
- Set items directamente
- Múltiples operaciones

#### ✅ API Client (7 tests)
- `createCandidate`: Success con JSON
- `createCandidateWithCV`: Success con FormData
- Error 400: Validación con detalles
- Error 409: Email duplicado
- Error 500: Error del servidor
- Error 0: Error de red
- Inclusión de education/workExperience en FormData

#### ✅ Common Components (22 tests)
**Input (6 tests)**:
- Render con label
- Indicador de campo requerido (*)
- onChange al modificar valor
- Display de error
- Estado disabled
- Placeholder

**Button (7 tests)**:
- Render con texto
- onClick al hacer clic
- Variant primary (default)
- Variant secondary
- Variant danger
- Loading text "Cargando..."
- Disabled cuando loading

**FileUpload (6 tests)**:
- Render del input
- onFileSelect al seleccionar archivo
- Display de error
- Accept .pdf y .docx
- Info de tamaño máximo 10MB
- Validación de tipo de archivo

**ErrorMessage (3 tests)**:
- Render del mensaje
- No render si mensaje vacío
- Estilo de error

#### ✅ Section Components (14 tests)
**PersonalInfoSection (6 tests)**:
- Render de 5 campos (firstName, lastName, email, phone, address)
- Display de valores
- onChange por campo
- Display de errores por campo
- Campos requeridos marcados con *
- Título de sección

**EducationSection (8 tests)**:
- Título de sección
- Botón agregar educación
- Agregar nueva entrada
- Render de entradas existentes
- Eliminar entrada
- Checkbox isCurrent
- Deshabilitar endDate cuando isCurrent
- Display de errores por campo

#### ✅ Integration Tests (10 tests)
**AddCandidateForm**:
- Render completo del formulario
- Errores de validación al submit vacío
- Submit exitoso con datos válidos
- Error 409 (email duplicado)
- Error 500 (server error)
- Loading state durante submit
- Limpiar formulario
- Agregar/eliminar educación
- Agregar/eliminar experiencia
- Reset después de submit exitoso

## 🧪 Convenciones de Testing

### Naming

```typescript
describe('ComponentName', () => {
  describe('functionName', () => {
    it('should do something when condition', () => {
      // Test
    });
  });
});
```

### Estructura de Test

```typescript
it('should do something', () => {
  // 1. Arrange - Configurar
  const mockFn = jest.fn();
  
  // 2. Act - Ejecutar
  render(<Component prop={mockFn} />);
  fireEvent.click(screen.getByText('Button'));
  
  // 3. Assert - Verificar
  expect(mockFn).toHaveBeenCalled();
});
```

### Queries Preferidas

1. **getByRole**: `getByRole('button', { name: /submit/i })`
2. **getByLabelText**: `getByLabelText(/nombre/i)`
3. **getByPlaceholderText**: `getByPlaceholderText('Enter name')`
4. **getByText**: `getByText(/save/i)`
5. **getByDisplayValue**: `getByDisplayValue('John')`

### Async Testing

```typescript
it('should handle async operation', async () => {
  render(<Component />);
  
  // Wait for element
  const element = await screen.findByText('Loaded');
  expect(element).toBeInTheDocument();
  
  // Wait for condition
  await waitFor(() => {
    expect(screen.getByText('Success')).toBeInTheDocument();
  });
});
```

## 🔧 Configuración

### jest.config.js

```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/__tests__/setup.ts'],
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/index.tsx',
    '!src/reportWebVitals.ts',
  ],
};
```

### setup.ts

```typescript
import '@testing-library/jest-dom';
```

### tsconfig.json

```json
{
  "compilerOptions": {
    "types": ["jest", "@testing-library/jest-dom"]
  }
}
```

## 🎯 Patterns Comunes

### Mock de API

```typescript
jest.mock('../api/candidates.api');
const mockAPI = candidatesAPI as jest.Mocked<typeof candidatesAPI>;

mockAPI.createCandidate.mockResolvedValue(mockData);
```

### Mock de Hooks

```typescript
jest.mock('../hooks/useForm');
const mockUseForm = useForm as jest.Mock;

mockUseForm.mockReturnValue({
  formData: {},
  handleSubmit: jest.fn(),
});
```

### User Events

```typescript
import { fireEvent } from '@testing-library/react';

// Input change
fireEvent.change(input, { target: { value: 'text' } });

// Button click
fireEvent.click(button);

// Checkbox toggle
fireEvent.click(checkbox);

// File upload
Object.defineProperty(input, 'files', {
  value: [file],
});
fireEvent.change(input);
```

## 📝 Best Practices

### ✅ DO

- **Test comportamiento, no implementación**
- **Usar queries accesibles** (getByRole, getByLabelText)
- **Limpiar mocks** con `beforeEach(() => jest.clearAllMocks())`
- **Esperar operaciones async** con waitFor o findBy
- **Test edge cases** (valores vacíos, errores, límites)
- **Test casos de éxito y error**

### ❌ DON'T

- No testear detalles de implementación
- No usar selectores frágiles (clases CSS, IDs)
- No testear librerías externas
- No duplicar tests
- No hacer tests dependientes entre sí
- No usar `setTimeout` sin waitFor

## 🐛 Troubleshooting

### Error: "Not wrapped in act(...)"

```typescript
// ❌ Incorrecto
fireEvent.click(button);
expect(result).toBe(expected);

// ✅ Correcto
await waitFor(() => {
  fireEvent.click(button);
  expect(result).toBe(expected);
});
```

### Error: "Unable to find element"

```typescript
// Usar findBy para async
const element = await screen.findByText('Loaded');

// Verificar que no existe
expect(screen.queryByText('Text')).not.toBeInTheDocument();
```

### Error: "Multiple elements found"

```typescript
// Usar getAllBy
const buttons = screen.getAllByRole('button');
expect(buttons).toHaveLength(3);

// O ser más específico
const submitButton = screen.getByRole('button', { name: /submit/i });
```

## 📈 Métricas de Calidad

### Coverage Goals

- **Statements**: >80%
- **Branches**: >75%
- **Functions**: >80%
- **Lines**: >80%

### Test Quality

- ✅ Tests pasan consistentemente
- ✅ Tests son rápidos (<100ms por test)
- ✅ Tests son independientes
- ✅ Tests son legibles y mantenibles
- ✅ Mocks están aislados y limpios

## 🔄 Continuous Integration

```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - run: npm test -- --watchAll=false --coverage
```

## 📚 Referencias

- [Testing Library Docs](https://testing-library.com/docs/react-testing-library/intro/)
- [Jest Docs](https://jestjs.io/docs/getting-started)
- [Testing Library Queries](https://testing-library.com/docs/queries/about)
- [Common Mistakes](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

---

**Status**: ✅ Suite completa de 91 tests implementada

**Last Updated**: November 17, 2025
