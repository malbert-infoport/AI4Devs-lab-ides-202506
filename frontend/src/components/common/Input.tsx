import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  required?: boolean;
}

export const Input: React.FC<InputProps> = ({ label, error, required, ...props }) => {
  const id = props.id || `input-${label.replace(/\s+/g, '-').toLowerCase()}`;
  
  return (
    <div style={{ marginBottom: '1rem' }}>
      <label htmlFor={id} style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
        {label} {required && <span style={{ color: 'red' }}>*</span>}
      </label>
      <input
        {...props}
        id={id}
        style={{
          width: '100%',
          padding: '0.5rem',
          border: error ? '1px solid red' : '1px solid #ccc',
          borderRadius: '4px',
          fontSize: '1rem',
          ...props.style,
        }}
      />
      {error && <span style={{ color: 'red', fontSize: '0.875rem' }}>{error}</span>}
    </div>
  );
};
