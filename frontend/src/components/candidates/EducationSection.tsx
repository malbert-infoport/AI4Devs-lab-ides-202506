import React from 'react';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { EducationFormData, FormErrors } from '../../types';

interface EducationSectionProps {
  education: EducationFormData[];
  errors: FormErrors;
  onChange: (education: EducationFormData[]) => void;
}

export const EducationSection: React.FC<EducationSectionProps> = ({
  education,
  errors,
  onChange,
}) => {
  const addEducation = () => {
    onChange([
      ...education,
      {
        institution: '',
        degree: '',
        fieldOfStudy: '',
        startDate: '',
        endDate: '',
        isCurrent: false,
      },
    ]);
  };

  const removeEducation = (index: number) => {
    onChange(education.filter((_, i) => i !== index));
  };

  const updateEducation = (index: number, field: keyof EducationFormData, value: any) => {
    const updated = education.map((edu, i) =>
      i === index ? { ...edu, [field]: value } : edu
    );
    onChange(updated);
  };

  return (
    <div style={{ marginBottom: '2rem' }}>
      <h2 style={{ marginBottom: '1rem' }}>Educación</h2>

      {education.map((edu, index) => (
        <div
          key={index}
          style={{
            border: '1px solid #ddd',
            padding: '1rem',
            borderRadius: '4px',
            marginBottom: '1rem',
            position: 'relative',
          }}
        >
          <h3 style={{ marginBottom: '1rem' }}>Educación {index + 1}</h3>

          <Input
            label="Institución"
            required
            value={edu.institution}
            onChange={(e) => updateEducation(index, 'institution', e.target.value)}
            error={errors[`education.${index}.institution`]}
            placeholder="Universidad Complutense de Madrid"
          />

          <Input
            label="Título"
            required
            value={edu.degree}
            onChange={(e) => updateEducation(index, 'degree', e.target.value)}
            error={errors[`education.${index}.degree`]}
            placeholder="Ingeniería Informática"
          />

          <Input
            label="Campo de Estudio"
            value={edu.fieldOfStudy}
            onChange={(e) => updateEducation(index, 'fieldOfStudy', e.target.value)}
            error={errors[`education.${index}.fieldOfStudy`]}
            placeholder="Software"
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Input
              label="Fecha de Inicio"
              type="date"
              required
              value={edu.startDate}
              onChange={(e) => updateEducation(index, 'startDate', e.target.value)}
              error={errors[`education.${index}.startDate`]}
            />

            <Input
              label="Fecha de Fin"
              type="date"
              value={edu.endDate}
              onChange={(e) => updateEducation(index, 'endDate', e.target.value)}
              error={errors[`education.${index}.endDate`]}
              disabled={edu.isCurrent}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={edu.isCurrent}
                onChange={(e) => {
                  const isChecked = e.target.checked;
                  const updated = education.map((item, i) =>
                    i === index
                      ? { ...item, isCurrent: isChecked, endDate: isChecked ? '' : item.endDate }
                      : item
                  );
                  onChange(updated);
                }}
                style={{ marginRight: '0.5rem' }}
              />
              Actualmente estudiando
            </label>
          </div>

          {errors[`education.${index}.dates`] && (
            <span style={{ color: 'red', fontSize: '0.875rem' }}>
              {errors[`education.${index}.dates`]}
            </span>
          )}

          <Button
            variant="danger"
            onClick={() => removeEducation(index)}
            style={{ marginTop: '0.5rem' }}
          >
            Eliminar Educación
          </Button>
        </div>
      ))}

      <Button variant="secondary" onClick={addEducation}>
        + Agregar Educación
      </Button>
    </div>
  );
};
