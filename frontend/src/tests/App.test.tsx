import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../App';

test('renders add candidate form', () => {
  render(<App />);
  const heading = screen.getByRole('heading', { name: /Añadir Candidato/i });
  expect(heading).toBeInTheDocument();
});
