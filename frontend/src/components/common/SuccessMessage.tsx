import React from 'react';

interface SuccessMessageProps {
  message: string;
}

export const SuccessMessage: React.FC<SuccessMessageProps> = ({ message }) => {
  if (!message) return null;

  return (
    <div
      style={{
        padding: '1rem',
        backgroundColor: '#d4edda',
        color: '#155724',
        border: '1px solid #c3e6cb',
        borderRadius: '4px',
        marginBottom: '1rem',
      }}
    >
      ✓ {message}
    </div>
  );
};
