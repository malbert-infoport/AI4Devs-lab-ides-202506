import { VALIDATION_RULES } from '../constants/validation.constants';
import { ERROR_MESSAGES } from '../constants/messages.constants';
import { CandidateFormData, EducationFormData, WorkExperienceFormData, FormErrors } from '../types';

/**
 * Valida email
 */
export const validateEmail = (email: string): string | null => {
  if (!email) return ERROR_MESSAGES.REQUIRED_EMAIL;
  if (!VALIDATION_RULES.email.pattern.test(email)) return ERROR_MESSAGES.INVALID_EMAIL;
  if (email.length > VALIDATION_RULES.email.max) {
    return ERROR_MESSAGES.MAX_LENGTH('Email', VALIDATION_RULES.email.max);
  }
  return null;
};

/**
 * Valida firstName
 */
export const validateFirstName = (firstName: string): string | null => {
  if (!firstName) return ERROR_MESSAGES.REQUIRED_FIRST_NAME;
  if (firstName.length < VALIDATION_RULES.firstName.min) {
    return ERROR_MESSAGES.MIN_LENGTH('Nombre', VALIDATION_RULES.firstName.min);
  }
  if (firstName.length > VALIDATION_RULES.firstName.max) {
    return ERROR_MESSAGES.MAX_LENGTH('Nombre', VALIDATION_RULES.firstName.max);
  }
  if (!VALIDATION_RULES.firstName.pattern.test(firstName)) {
    return ERROR_MESSAGES.INVALID_FIRST_NAME;
  }
  return null;
};

/**
 * Valida lastName
 */
export const validateLastName = (lastName: string): string | null => {
  if (!lastName) return ERROR_MESSAGES.REQUIRED_LAST_NAME;
  if (lastName.length < VALIDATION_RULES.lastName.min) {
    return ERROR_MESSAGES.MIN_LENGTH('Apellido', VALIDATION_RULES.lastName.min);
  }
  if (lastName.length > VALIDATION_RULES.lastName.max) {
    return ERROR_MESSAGES.MAX_LENGTH('Apellido', VALIDATION_RULES.lastName.max);
  }
  return null;
};

/**
 * Valida phone (opcional)
 */
export const validatePhone = (phone: string): string | null => {
  if (!phone) return null; // Opcional
  if (!VALIDATION_RULES.phone.pattern.test(phone)) return ERROR_MESSAGES.INVALID_PHONE;
  if (phone.length > VALIDATION_RULES.phone.max) {
    return ERROR_MESSAGES.MAX_LENGTH('Teléfono', VALIDATION_RULES.phone.max);
  }
  return null;
};

/**
 * Valida address (opcional)
 */
export const validateAddress = (address: string): string | null => {
  if (!address) return null; // Opcional
  if (address.length > VALIDATION_RULES.address.max) {
    return ERROR_MESSAGES.MAX_LENGTH('Dirección', VALIDATION_RULES.address.max);
  }
  return null;
};

/**
 * Valida fechas
 */
export const validateDateRange = (
  startDate: string,
  endDate: string,
  isCurrent: boolean
): string | null => {
  if (!startDate) return ERROR_MESSAGES.REQUIRED_START_DATE;

  // Verificar que startDate no sea futura
  const start = new Date(startDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (start > today) {
    return ERROR_MESSAGES.FUTURE_DATE;
  }

  // Si isCurrent es true, endDate debe estar vacío
  if (isCurrent && endDate) {
    return ERROR_MESSAGES.INCONSISTENT_IS_CURRENT;
  }

  // Si isCurrent es false, endDate es obligatorio
  if (!isCurrent && !endDate) {
    return ERROR_MESSAGES.MISSING_END_DATE;
  }

  // Si hay endDate, validar que sea posterior a startDate
  if (endDate) {
    const end = new Date(endDate);
    if (end <= start) {
      return ERROR_MESSAGES.INVALID_DATE_RANGE;
    }
  }

  return null;
};

/**
 * Valida un item de educación
 */
export const validateEducationItem = (edu: EducationFormData, index: number): FormErrors => {
  const errors: FormErrors = {};

  if (!edu.institution) {
    errors[`education.${index}.institution`] = ERROR_MESSAGES.REQUIRED_INSTITUTION;
  } else if (edu.institution.length > VALIDATION_RULES.institution.max) {
    errors[`education.${index}.institution`] = ERROR_MESSAGES.MAX_LENGTH('Institución', VALIDATION_RULES.institution.max);
  }

  if (!edu.degree) {
    errors[`education.${index}.degree`] = ERROR_MESSAGES.REQUIRED_DEGREE;
  } else if (edu.degree.length > VALIDATION_RULES.degree.max) {
    errors[`education.${index}.degree`] = ERROR_MESSAGES.MAX_LENGTH('Título', VALIDATION_RULES.degree.max);
  }

  if (edu.fieldOfStudy && edu.fieldOfStudy.length > VALIDATION_RULES.fieldOfStudy.max) {
    errors[`education.${index}.fieldOfStudy`] = ERROR_MESSAGES.MAX_LENGTH('Campo de estudio', VALIDATION_RULES.fieldOfStudy.max);
  }

  const dateError = validateDateRange(edu.startDate, edu.endDate, edu.isCurrent);
  if (dateError) {
    errors[`education.${index}.dates`] = dateError;
  }

  return errors;
};

/**
 * Valida un item de experiencia laboral
 */
export const validateWorkExperienceItem = (work: WorkExperienceFormData, index: number): FormErrors => {
  const errors: FormErrors = {};

  if (!work.company) {
    errors[`workExperience.${index}.company`] = ERROR_MESSAGES.REQUIRED_COMPANY;
  } else if (work.company.length > VALIDATION_RULES.company.max) {
    errors[`workExperience.${index}.company`] = ERROR_MESSAGES.MAX_LENGTH('Empresa', VALIDATION_RULES.company.max);
  }

  if (!work.position) {
    errors[`workExperience.${index}.position`] = ERROR_MESSAGES.REQUIRED_POSITION;
  } else if (work.position.length > VALIDATION_RULES.position.max) {
    errors[`workExperience.${index}.position`] = ERROR_MESSAGES.MAX_LENGTH('Cargo', VALIDATION_RULES.position.max);
  }

  const dateError = validateDateRange(work.startDate, work.endDate, work.isCurrent);
  if (dateError) {
    errors[`workExperience.${index}.dates`] = dateError;
  }

  return errors;
};

/**
 * Valida archivo CV
 */
export const validateCVFile = (file: File | null): string | null => {
  if (!file) return null; // Opcional

  const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
  const ALLOWED_TYPES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

  if (file.size > MAX_SIZE) {
    return ERROR_MESSAGES.FILE_TOO_LARGE;
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return ERROR_MESSAGES.INVALID_FILE_TYPE;
  }

  return null;
};

/**
 * Valida todo el formulario
 */
export const validateCandidateForm = (formData: CandidateFormData, cvFile: File | null): FormErrors => {
  const errors: FormErrors = {};

  // Validar datos personales
  const firstNameError = validateFirstName(formData.firstName);
  if (firstNameError) errors.firstName = firstNameError;

  const lastNameError = validateLastName(formData.lastName);
  if (lastNameError) errors.lastName = lastNameError;

  const emailError = validateEmail(formData.email);
  if (emailError) errors.email = emailError;

  const phoneError = validatePhone(formData.phone);
  if (phoneError) errors.phone = phoneError;

  const addressError = validateAddress(formData.address);
  if (addressError) errors.address = addressError;

  // Validar educación
  formData.education.forEach((edu, index) => {
    const eduErrors = validateEducationItem(edu, index);
    Object.assign(errors, eduErrors);
  });

  // Validar experiencia
  formData.workExperience.forEach((work, index) => {
    const workErrors = validateWorkExperienceItem(work, index);
    Object.assign(errors, workErrors);
  });

  // Validar archivo
  const fileError = validateCVFile(cvFile);
  if (fileError) errors.cvFile = fileError;

  return errors;
};
