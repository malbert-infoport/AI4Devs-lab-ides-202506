import { render, screen, fireEvent } from '@testing-library/react';
import { PersonalInfoSection } from '../../candidates/PersonalInfoSection';
import { FormErrors } from '../../../types';

describe('PersonalInfoSection Component', () => {
  const mockOnChange = jest.fn();
  
  const defaultProps = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    errors: {} as FormErrors,
    onChange: mockOnChange,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render all personal info fields', () => {
    render(<PersonalInfoSection {...defaultProps} />);

    expect(screen.getByLabelText(/Nombre/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Apellido/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Teléfono/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Dirección/i)).toBeInTheDocument();
  });  it('should display field values', () => {
    const props = {
      ...defaultProps,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
    };
    
    render(<PersonalInfoSection {...props} />);
    
    expect(screen.getByDisplayValue('John')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Doe')).toBeInTheDocument();
    expect(screen.getByDisplayValue('john@example.com')).toBeInTheDocument();
  });

  it('should call onChange when fields are modified', () => {
    render(<PersonalInfoSection {...defaultProps} />);
    
    const firstNameInput = screen.getByLabelText(/Nombre/i);
    fireEvent.change(firstNameInput, { target: { value: 'John' } });
    
    expect(mockOnChange).toHaveBeenCalledWith('firstName', 'John');
  });

  it('should display error messages', () => {
    const propsWithErrors = {
      ...defaultProps,
      errors: {
        firstName: 'First name is required',
        email: 'Invalid email format',
      } as FormErrors,
    };
    
    render(<PersonalInfoSection {...propsWithErrors} />);
    
    expect(screen.getByText('First name is required')).toBeInTheDocument();
    expect(screen.getByText('Invalid email format')).toBeInTheDocument();
  });

  it('should mark required fields', () => {
    render(<PersonalInfoSection {...defaultProps} />);
    
    // First name, last name, and email should be required
    const requiredIndicators = screen.getAllByText('*');
    expect(requiredIndicators.length).toBeGreaterThanOrEqual(3);
  });

  it('should render section title', () => {
    render(<PersonalInfoSection {...defaultProps} />);
    
    expect(screen.getByRole('heading', { name: /Datos Personales/i })).toBeInTheDocument();
  });
});
