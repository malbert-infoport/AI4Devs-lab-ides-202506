// Mensajes de error y éxito
export const ERROR_MESSAGES = {
  // Campos requeridos
  REQUIRED_FIELD: 'Este campo es obligatorio',
  REQUIRED_FIRST_NAME: 'El nombre es obligatorio',
  REQUIRED_LAST_NAME: 'El apellido es obligatorio',
  REQUIRED_EMAIL: 'El email es obligatorio',
  REQUIRED_INSTITUTION: 'La institución es obligatoria',
  REQUIRED_DEGREE: 'El título es obligatorio',
  REQUIRED_START_DATE: 'La fecha de inicio es obligatoria',
  REQUIRED_END_DATE: 'La fecha de fin es obligatoria cuando no está en curso',
  REQUIRED_COMPANY: 'La empresa es obligatoria',
  REQUIRED_POSITION: 'El cargo es obligatorio',

  // Formato
  INVALID_EMAIL: 'El email no tiene un formato válido',
  INVALID_PHONE: 'El teléfono debe tener formato internacional (ej: +34612345678)',
  INVALID_FIRST_NAME: 'El nombre solo puede contener letras y espacios',
  
  // Longitud
  MIN_LENGTH: (field: string, min: number) => `${field} debe tener al menos ${min} caracteres`,
  MAX_LENGTH: (field: string, max: number) => `${field} no puede exceder ${max} caracteres`,

  // Fechas
  FUTURE_DATE: 'La fecha no puede ser futura',
  INVALID_DATE_RANGE: 'La fecha de inicio debe ser anterior a la fecha de fin',
  INCONSISTENT_IS_CURRENT: 'Si está actualmente trabajando/estudiando, la fecha de fin debe estar vacía',
  MISSING_END_DATE: 'La fecha de fin es obligatoria si no está en curso',

  // Archivo
  FILE_TOO_LARGE: 'El archivo no puede exceder 10 MB',
  INVALID_FILE_TYPE: 'Solo se permiten archivos PDF o DOCX',

  // API
  NETWORK_ERROR: 'No se pudo conectar con el servidor. Verifique su conexión',
  SERVER_ERROR: 'Error del servidor. Por favor, inténtelo más tarde',
  EMAIL_DUPLICATE: 'Este email ya está registrado en el sistema',
  VALIDATION_ERROR: 'Los datos proporcionados no son válidos',
  UNKNOWN_ERROR: 'Ocurrió un error inesperado',
} as const;

export const SUCCESS_MESSAGES = {
  CANDIDATE_CREATED: '¡Candidato añadido exitosamente!',
  FORM_RESET: 'Formulario limpiado',
} as const;
