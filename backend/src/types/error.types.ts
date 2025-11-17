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
