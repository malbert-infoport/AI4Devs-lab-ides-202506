import React, { useEffect } from 'react';
import { useAddCandidateForm } from '../../hooks/useAddCandidateForm';
import { PersonalInfoSection } from './PersonalInfoSection';
import { EducationSection } from './EducationSection';
import { WorkExperienceSection } from './WorkExperienceSection';
import { FileUpload } from '../common/FileUpload';
import { Button } from '../common/Button';
import { ErrorMessage } from '../common/ErrorMessage';
import { SuccessMessage } from '../common/SuccessMessage';
import { SUCCESS_MESSAGES } from '../../constants/messages.constants';

export const AddCandidateForm: React.FC = () => {
  const {
    formData,
    errors,
    loading,
    submitStatus,
    updateField,
    updateEducation,
    updateWorkExperience,
    setCvFile,
    handleSubmit,
    reset,
  } = useAddCandidateForm();

  // Scroll al inicio cuando hay éxito
  useEffect(() => {
    if (submitStatus === 'success') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [submitStatus]);

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
      <h1 style={{ marginBottom: '2rem' }}>Añadir Candidato</h1>

      {submitStatus === 'success' && (
        <SuccessMessage message={SUCCESS_MESSAGES.CANDIDATE_CREATED} />
      )}

      {errors.submit && <ErrorMessage message={errors.submit} />}

      <form onSubmit={handleSubmit}>
        <PersonalInfoSection
          firstName={formData.firstName}
          lastName={formData.lastName}
          email={formData.email}
          phone={formData.phone}
          address={formData.address}
          errors={errors}
          onChange={(field, value) => updateField(field as keyof typeof formData, value)}
        />

        <EducationSection
          education={formData.education}
          errors={errors}
          onChange={updateEducation}
        />

        <WorkExperienceSection
          workExperience={formData.workExperience}
          errors={errors}
          onChange={updateWorkExperience}
        />

        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>CV (Opcional)</h2>
          <FileUpload
            label="Subir CV"
            onFileSelect={setCvFile}
            error={errors.cvFile}
          />
        </div>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
          <Button type="button" variant="secondary" onClick={reset} disabled={loading}>
            Limpiar
          </Button>
          <Button type="submit" variant="primary" loading={loading} disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar Candidato'}
          </Button>
        </div>
      </form>
    </div>
  );
};
