// Constantes de la API
export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3010';
export const API_TIMEOUT = 30000; // 30 segundos

export const API_ENDPOINTS = {
  CANDIDATES: '/api/candidates',
  HEALTH: '/',
} as const;

// Configuración de archivos
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;
export const ALLOWED_FILE_EXTENSIONS = ['.pdf', '.docx'] as const;
