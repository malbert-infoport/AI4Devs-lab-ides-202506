import apiClient from './client';
import { CreateCandidateDTO, Candidate, APIErrorResponse } from '../types';
import { API_ENDPOINTS } from '../constants/api.constants';

/**
 * API para gestión de candidatos
 */
export const candidatesAPI = {
  /**
   * Crea un nuevo candidato (sin archivo)
   */
  async createCandidate(data: CreateCandidateDTO): Promise<Candidate> {
    try {
      const response = await apiClient.post<Candidate>(API_ENDPOINTS.CANDIDATES, data);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  },

  /**
   * Crea un nuevo candidato con archivo CV
   */
  async createCandidateWithCV(data: CreateCandidateDTO, cvFile: File): Promise<Candidate> {
    try {
      const formData = new FormData();

      // Agregar datos básicos
      formData.append('firstName', data.firstName);
      formData.append('lastName', data.lastName);
      formData.append('email', data.email);

      if (data.phone) formData.append('phone', data.phone);
      if (data.address) formData.append('address', data.address);

      // Agregar arrays como JSON strings
      if (data.education && data.education.length > 0) {
        formData.append('education', JSON.stringify(data.education));
      }

      if (data.workExperience && data.workExperience.length > 0) {
        formData.append('workExperience', JSON.stringify(data.workExperience));
      }

      // Agregar archivo
      formData.append('cvFile', cvFile);

      const response = await apiClient.post<Candidate>(API_ENDPOINTS.CANDIDATES, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  },

  /**
   * Maneja errores de API y los transforma en formato consistente
   */
  handleError(error: any): APIErrorResponse {
    if (error.response) {
      // El servidor respondió con un código de error
      return {
        error: error.response.data.error || 'Error',
        message: error.response.data.message || 'Error al procesar la solicitud',
        statusCode: error.response.status,
        details: error.response.data.details || [],
      };
    } else if (error.request) {
      // La petición se hizo pero no hubo respuesta
      return {
        error: 'NetworkError',
        message: 'No se pudo conectar con el servidor. Verifique su conexión.',
        statusCode: 0,
        details: [],
      };
    } else {
      // Error al configurar la petición
      return {
        error: 'UnknownError',
        message: error.message || 'Error desconocido',
        statusCode: -1,
        details: [],
      };
    }
  },
};

export default candidatesAPI;
