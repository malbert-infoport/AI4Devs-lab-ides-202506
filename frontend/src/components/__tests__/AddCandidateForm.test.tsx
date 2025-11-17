import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { AddCandidateForm } from '../candidates/AddCandidateForm';
import { candidatesAPI } from '../../api/candidates.api';
import { Candidate } from '../../types';

jest.mock('../../api/candidates.api', () => ({
  candidatesAPI: {
    createCandidate: jest.fn(),
    createCandidateWithCV: jest.fn(),
  },
}));
const mockAPI = candidatesAPI as jest.Mocked<typeof candidatesAPI>;

describe('AddCandidateForm Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Suprimir errores de consola para los tests de error handling
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should render complete form', () => {
    render(<AddCandidateForm />);
    
    expect(screen.getByText(/Datos Personales/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Educación/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Experiencia Laboral/i })).toBeInTheDocument();
    expect(screen.getByText(/Guardar Candidato/i)).toBeInTheDocument();
  });

  it('should show validation errors when submitting empty form', async () => {
    render(<AddCandidateForm />);
    
    const submitButton = screen.getByText(/Guardar Candidato/i);
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/El nombre es obligatorio/i)).toBeInTheDocument();
    });
  });

  it('should submit form successfully with valid data', async () => {
    const mockCandidate: Candidate = {
      id: 1,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      phone: '+34612345678',
      address: 'Test Address',
      documents: [],
      education: [],
      workExperience: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    mockAPI.createCandidate.mockResolvedValue(mockCandidate);

    render(<AddCandidateForm />);
    
    // Fill personal info
    fireEvent.change(screen.getByLabelText(/Nombre/i), { target: { value: 'John' } });
    fireEvent.change(screen.getByLabelText(/Apellido/i), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'john@example.com' } });
    
    const submitButton = screen.getByText(/Guardar Candidato/i);
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockAPI.createCandidate).toHaveBeenCalled();
      expect(screen.getByText(/Candidato añadido exitosamente/i)).toBeInTheDocument();
    });
  });

  it('should handle API error 409 (duplicate email)', async () => {
    const error = {
      statusCode: 409,
      message: 'Email already exists',
    };
    
    mockAPI.createCandidate.mockRejectedValue(error);

    render(<AddCandidateForm />);
    
    // Fill form with valid data
    fireEvent.change(screen.getByLabelText(/Nombre/i), { target: { value: 'John' } });
    fireEvent.change(screen.getByLabelText(/Apellido/i), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'duplicate@example.com' } });
    
    const submitButton = screen.getByText(/Guardar Candidato/i);
    fireEvent.click(submitButton);
    
    // Verificar que el API fue llamado
    await waitFor(() => {
      expect(mockAPI.createCandidate).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: 'John',
          lastName: 'Doe',
          email: 'duplicate@example.com',
        })
      );
    });
    
    // Verificar que el mensaje de error de email duplicado aparece
    await waitFor(() => {
      expect(screen.getByText(/Este email ya está registrado en el sistema/i)).toBeInTheDocument();
    });
  });

  it('should handle API error 500 (server error)', async () => {
    const error = {
      statusCode: 500,
      message: 'Server error occurred',
    };
    
    mockAPI.createCandidate.mockRejectedValue(error);

    render(<AddCandidateForm />);
    
    // Fill form with valid data
    fireEvent.change(screen.getByLabelText(/Nombre/i), { target: { value: 'Jane' } });
    fireEvent.change(screen.getByLabelText(/Apellido/i), { target: { value: 'Smith' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'jane@example.com' } });
    
    const submitButton = screen.getByText(/Guardar Candidato/i);
    fireEvent.click(submitButton);
    
    // Verificar que el API fue llamado
    await waitFor(() => {
      expect(mockAPI.createCandidate).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane@example.com',
        })
      );
    });
    
    // Verificar que el mensaje de error del servidor aparece
    await waitFor(() => {
      expect(screen.getByText(/Server error occurred/i)).toBeInTheDocument();
    });
  });

  it('should show loading state while submitting', async () => {
    mockAPI.createCandidate.mockImplementation(() => 
      new Promise(resolve => setTimeout(resolve, 100))
    );

    render(<AddCandidateForm />);
    
    fireEvent.change(screen.getByLabelText(/Nombre/i), { target: { value: 'John' } });
    fireEvent.change(screen.getByLabelText(/Apellido/i), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'john@example.com' } });
    
    const submitButton = screen.getByText(/Guardar Candidato/i);
    fireEvent.click(submitButton);
    
    expect(screen.getByText(/Cargando/i)).toBeInTheDocument();
  });

  it('should clear form when clear button is clicked', () => {
    render(<AddCandidateForm />);
    
    // Fill form
    fireEvent.change(screen.getByLabelText(/Nombre/i), { target: { value: 'John' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'john@example.com' } });
    
    // Click clear button
    const clearButton = screen.getByText(/Limpiar/i);
    fireEvent.click(clearButton);
    
    // Form should be empty
    expect(screen.getByLabelText(/Nombre/i)).toHaveValue('');
    expect(screen.getByLabelText(/Email/i)).toHaveValue('');
  });

  it('should add and remove education entries', () => {
    render(<AddCandidateForm />);
    
    const addEducationButton = screen.getByText(/Agregar Educación/i);
    fireEvent.click(addEducationButton);
    
    // Should show education form
    expect(screen.getByText(/Educación 1/i)).toBeInTheDocument();
    
    // Remove education
    const removeButton = screen.getByText(/Eliminar Educación/i);
    fireEvent.click(removeButton);
    
    // Should be removed
    expect(screen.queryByText(/Educación 1/i)).not.toBeInTheDocument();
  });

  it('should add and remove work experience entries', () => {
    render(<AddCandidateForm />);
    
    const addWorkButton = screen.getByText(/Agregar Experiencia Laboral/i);
    fireEvent.click(addWorkButton);
    
    // Should show work experience form
    expect(screen.getByText(/Experiencia 1/i)).toBeInTheDocument();
    
    // Remove experience
    const removeButton = screen.getByText(/Eliminar Experiencia/i);
    fireEvent.click(removeButton);
    
    // Should be removed
    expect(screen.queryByText(/Experiencia 1/i)).not.toBeInTheDocument();
  });

  it('should reset form after successful submission', async () => {
    const mockCandidate: Candidate = {
      id: 1,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      documents: [],
      education: [],
      workExperience: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    mockAPI.createCandidate.mockResolvedValue(mockCandidate);

    render(<AddCandidateForm />);
    
    // Fill and submit
    fireEvent.change(screen.getByLabelText(/Nombre/i), { target: { value: 'John' } });
    fireEvent.change(screen.getByLabelText(/Apellido/i), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'john@example.com' } });
    
    const submitButton = screen.getByText(/Guardar Candidato/i);
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/¡Candidato añadido exitosamente!/i)).toBeInTheDocument();
    });

    // Form should be reset
    await waitFor(() => {
      expect(screen.getByLabelText(/Nombre/i)).toHaveValue('');
    });
  });
});
