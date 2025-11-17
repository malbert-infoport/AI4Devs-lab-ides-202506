import React from 'react';
import { Input } from '../common/Input';
import { TextArea } from '../common/TextArea';
import { Button } from '../common/Button';
import { WorkExperienceFormData, FormErrors } from '../../types';

interface WorkExperienceSectionProps {
  workExperience: WorkExperienceFormData[];
  errors: FormErrors;
  onChange: (workExperience: WorkExperienceFormData[]) => void;
}

export const WorkExperienceSection: React.FC<WorkExperienceSectionProps> = ({
  workExperience,
  errors,
  onChange,
}) => {
  const addWorkExperience = () => {
    onChange([
      ...workExperience,
      {
        company: '',
        position: '',
        description: '',
        startDate: '',
        endDate: '',
        isCurrent: false,
      },
    ]);
  };

  const removeWorkExperience = (index: number) => {
    onChange(workExperience.filter((_, i) => i !== index));
  };

  const updateWorkExperience = (
    index: number,
    field: keyof WorkExperienceFormData,
    value: any
  ) => {
    const updated = workExperience.map((work, i) =>
      i === index ? { ...work, [field]: value } : work
    );
    onChange(updated);
  };

  return (
    <div style={{ marginBottom: '2rem' }}>
      <h2 style={{ marginBottom: '1rem' }}>Experiencia Laboral</h2>

      {workExperience.map((work, index) => (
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
          <h3 style={{ marginBottom: '1rem' }}>Experiencia {index + 1}</h3>

          <Input
            label="Empresa"
            required
            value={work.company}
            onChange={(e) => updateWorkExperience(index, 'company', e.target.value)}
            error={errors[`workExperience.${index}.company`]}
            placeholder="Tech Solutions S.L."
          />

          <Input
            label="Cargo"
            required
            value={work.position}
            onChange={(e) => updateWorkExperience(index, 'position', e.target.value)}
            error={errors[`workExperience.${index}.position`]}
            placeholder="Backend Developer"
          />

          <TextArea
            label="Descripción"
            value={work.description}
            onChange={(e) => updateWorkExperience(index, 'description', e.target.value)}
            error={errors[`workExperience.${index}.description`]}
            placeholder="Desarrollo de APIs REST con Node.js y TypeScript"
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Input
              label="Fecha de Inicio"
              type="date"
              required
              value={work.startDate}
              onChange={(e) => updateWorkExperience(index, 'startDate', e.target.value)}
              error={errors[`workExperience.${index}.startDate`]}
            />

            <Input
              label="Fecha de Fin"
              type="date"
              value={work.endDate}
              onChange={(e) => updateWorkExperience(index, 'endDate', e.target.value)}
              error={errors[`workExperience.${index}.endDate`]}
              disabled={work.isCurrent}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={work.isCurrent}
                onChange={(e) => {
                  const isChecked = e.target.checked;
                  const updated = workExperience.map((item, i) =>
                    i === index
                      ? { ...item, isCurrent: isChecked, endDate: isChecked ? '' : item.endDate }
                      : item
                  );
                  onChange(updated);
                }}
                style={{ marginRight: '0.5rem' }}
              />
              Actualmente trabajando aquí
            </label>
          </div>

          {errors[`workExperience.${index}.dates`] && (
            <span style={{ color: 'red', fontSize: '0.875rem' }}>
              {errors[`workExperience.${index}.dates`]}
            </span>
          )}

          <Button
            variant="danger"
            onClick={() => removeWorkExperience(index)}
            style={{ marginTop: '0.5rem' }}
          >
            Eliminar Experiencia
          </Button>
        </div>
      ))}

      <Button variant="secondary" onClick={addWorkExperience}>
        + Agregar Experiencia Laboral
      </Button>
    </div>
  );
};
