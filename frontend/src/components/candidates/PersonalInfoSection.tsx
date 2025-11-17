import React from 'react';
import { Input } from '../common/Input';
import { TextArea } from '../common/TextArea';
import { FormErrors } from '../../types';

interface PersonalInfoSectionProps {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  errors: FormErrors;
  onChange: (field: string, value: string) => void;
}

export const PersonalInfoSection: React.FC<PersonalInfoSectionProps> = ({
  firstName,
  lastName,
  email,
  phone,
  address,
  errors,
  onChange,
}) => {
  return (
    <div style={{ marginBottom: '2rem' }}>
      <h2 style={{ marginBottom: '1rem' }}>Datos Personales</h2>

      <Input
        label="Nombre"
        required
        value={firstName}
        onChange={(e) => onChange('firstName', e.target.value)}
        error={errors.firstName}
        placeholder="Juan"
      />

      <Input
        label="Apellido"
        required
        value={lastName}
        onChange={(e) => onChange('lastName', e.target.value)}
        error={errors.lastName}
        placeholder="Pérez García"
      />

      <Input
        label="Email"
        type="email"
        required
        value={email}
        onChange={(e) => onChange('email', e.target.value)}
        error={errors.email}
        placeholder="juan.perez@example.com"
      />

      <Input
        label="Teléfono"
        type="tel"
        value={phone}
        onChange={(e) => onChange('phone', e.target.value)}
        error={errors.phone}
        placeholder="+34612345678"
      />

      <TextArea
        label="Dirección"
        value={address}
        onChange={(e) => onChange('address', e.target.value)}
        error={errors.address}
        placeholder="Calle Principal 123, Madrid"
      />
    </div>
  );
};
