import React, { useState } from 'react';
import { validateCVFile } from '../../utils/validation.utils';

interface FileUploadProps {
  label: string;
  onFileSelect: (file: File | null) => void;
  error?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({ label, onFileSelect, error }) => {
  const [fileName, setFileName] = useState<string>('');
  const [localError, setLocalError] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setLocalError('');

    if (!file) {
      setFileName('');
      onFileSelect(null);
      return;
    }

    // Validar archivo
    const validationError = validateCVFile(file);
    if (validationError) {
      setLocalError(validationError);
      e.target.value = '';
      setFileName('');
      onFileSelect(null);
      return;
    }

    setFileName(file.name);
    onFileSelect(file);
  };

  const displayError = error || localError;
  const inputId = `file-upload-${label.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <div style={{ marginBottom: '1rem' }}>
      <label htmlFor={inputId} style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
        {label}
      </label>
      <input
        id={inputId}
        type="file"
        accept=".pdf,.docx"
        onChange={handleFileChange}
        style={{
          display: 'block',
          marginBottom: '0.5rem',
        }}
      />
      {fileName && <p style={{ fontSize: '0.875rem', color: '#666' }}>Archivo: {fileName}</p>}
      {displayError && <span style={{ color: 'red', fontSize: '0.875rem' }}>{displayError}</span>}
      <small style={{ color: '#666', display: 'block', marginTop: '0.25rem' }}>
        Formatos permitidos: PDF, DOCX. Tamaño máximo: 10 MB
      </small>
    </div>
  );
};
