// Reglas de validación
export const VALIDATION_RULES = {
  firstName: {
    min: 2,
    max: 100,
    pattern: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
  },
  lastName: {
    min: 2,
    max: 100,
  },
  email: {
    max: 255,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  phone: {
    max: 20,
    pattern: /^\+?[1-9]\d{1,14}$/,
  },
  address: {
    max: 500,
  },
  institution: {
    max: 255,
  },
  degree: {
    max: 150,
  },
  fieldOfStudy: {
    max: 150,
  },
  company: {
    max: 255,
  },
  position: {
    max: 150,
  },
} as const;
