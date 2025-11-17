import { useState, useCallback } from 'react';
import { CandidateFormData, FormErrors, FormStatus, CreateCandidateDTO, CreateEducationDTO, CreateWorkExperienceDTO } from '../types';
import { validateCandidateForm } from '../utils/validation.utils';
import { candidatesAPI } from '../api/candidates.api';
import { ERROR_MESSAGES } from '../constants/messages.constants';

const INITIAL_FORM_DATA: CandidateFormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  education: [],
  workExperience: [],
};

export const useAddCandidateForm = () => {
  const [formData, setFormData] = useState<CandidateFormData>(INITIAL_FORM_DATA);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<FormStatus>('idle');

  /**
   * Actualiza un campo del formulario
   */
  const updateField = useCallback((field: keyof CandidateFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    
    // Limpiar error del campo al cambiar
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  }, [errors]);

  /**
   * Actualiza educación completa
   */
  const updateEducation = useCallback((education: any[]) => {
    setFormData((prev) => ({ ...prev, education }));
  }, []);

  /**
   * Actualiza experiencia laboral completa
   */
  const updateWorkExperience = useCallback((workExperience: any[]) => {
    setFormData((prev) => ({ ...prev, workExperience }));
  }, []);

  /**
   * Valida el formulario
   */
  const validate = useCallback((): boolean => {
    const validationErrors = validateCandidateForm(formData, cvFile);
    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  }, [formData, cvFile]);

  /**
   * Transforma datos del formulario a DTO para API
   */
  const transformToDTO = useCallback((): CreateCandidateDTO => {
    const dto: CreateCandidateDTO = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
    };

    if (formData.phone) dto.phone = formData.phone;
    if (formData.address) dto.address = formData.address;

    // Transformar educación
    if (formData.education.length > 0) {
      dto.education = formData.education.map((edu): CreateEducationDTO => ({
        institution: edu.institution,
        degree: edu.degree,
        fieldOfStudy: edu.fieldOfStudy || undefined,
        startDate: edu.startDate,
        endDate: edu.isCurrent ? null : (edu.endDate || null),
        isCurrent: edu.isCurrent,
      }));
    }

    // Transformar experiencia
    if (formData.workExperience.length > 0) {
      dto.workExperience = formData.workExperience.map((work): CreateWorkExperienceDTO => ({
        company: work.company,
        position: work.position,
        description: work.description || undefined,
        startDate: work.startDate,
        endDate: work.isCurrent ? null : (work.endDate || null),
        isCurrent: work.isCurrent,
      }));
    }

    return dto;
  }, [formData]);

  /**
   * Maneja el submit del formulario
   */
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    // Validar
    if (!validate()) {
      setSubmitStatus('error');
      return;
    }

    setLoading(true);
    setSubmitStatus('idle');

    try {
      const dto = transformToDTO();

      let response;
      if (cvFile) {
        response = await candidatesAPI.createCandidateWithCV(dto, cvFile);
      } else {
        response = await candidatesAPI.createCandidate(dto);
      }

      setSubmitStatus('success');
      
      // Reset form después de éxito
      setFormData(INITIAL_FORM_DATA);
      setCvFile(null);
      setErrors({});

      return response;
    } catch (error: any) {
      setSubmitStatus('error');

      // Manejar errores del backend
      if (error.statusCode === 400 && error.details && Array.isArray(error.details)) {
        // Errores de validación del backend
        const backendErrors: FormErrors = {};
        error.details.forEach((detail: any) => {
          backendErrors[detail.field] = detail.message;
        });
        setErrors(backendErrors);
      } else if (error.statusCode === 409) {
        // Email duplicado
        setErrors({ email: ERROR_MESSAGES.EMAIL_DUPLICATE });
      } else if (error.statusCode === 0) {
        // Error de red
        setErrors({ submit: ERROR_MESSAGES.NETWORK_ERROR });
      } else {
        // Error genérico
        setErrors({ submit: error.message || ERROR_MESSAGES.SERVER_ERROR });
      }

      // No lanzamos el error porque ya está manejado en el estado
      // y el componente mostrará el mensaje de error al usuario
    } finally {
      setLoading(false);
    }
  }, [cvFile, validate, transformToDTO]);

  /**
   * Resetea el formulario
   */
  const reset = useCallback(() => {
    setFormData(INITIAL_FORM_DATA);
    setCvFile(null);
    setErrors({});
    setLoading(false);
    setSubmitStatus('idle');
  }, []);

  return {
    formData,
    cvFile,
    errors,
    loading,
    submitStatus,
    updateField,
    updateEducation,
    updateWorkExperience,
    setCvFile,
    handleSubmit,
    reset,
  };
};
