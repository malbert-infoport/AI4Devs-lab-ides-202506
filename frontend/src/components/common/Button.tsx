import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  loading = false,
  disabled,
  ...props
}) => {
  const getBackgroundColor = () => {
    if (variant === 'primary') return '#007bff';
    if (variant === 'secondary') return '#6c757d';
    if (variant === 'danger') return '#dc3545';
    return '#007bff';
  };

  return (
    <button
      {...props}
      disabled={disabled || loading}
      style={{
        padding: '0.75rem 1.5rem',
        backgroundColor: getBackgroundColor(),
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        fontSize: '1rem',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled || loading ? 0.6 : 1,
        ...props.style,
      }}
    >
      {loading ? 'Cargando...' : children}
    </button>
  );
};
