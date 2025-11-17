import { render, screen, fireEvent } from '@testing-library/react';
import { EducationSection } from '../../candidates/EducationSection';
import { EducationFormData, FormErrors } from '../../../types';

describe('EducationSection Component', () => {
  const mockOnChange = jest.fn();
  
  const defaultProps = {
    education: [] as EducationFormData[],
    errors: {} as FormErrors,
    onChange: mockOnChange,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render section title', () => {
    render(<EducationSection {...defaultProps} />);
    
    expect(screen.getByRole('heading', { name: /Educación/i })).toBeInTheDocument();
  });

  it('should render add education button', () => {
    render(<EducationSection {...defaultProps} />);
    
    expect(screen.getByText(/Agregar Educación/i)).toBeInTheDocument();
  });

  it('should add new education entry', () => {
    render(<EducationSection {...defaultProps} />);
    
    const addButton = screen.getByText(/Agregar Educación/i);
    fireEvent.click(addButton);
    
    expect(mockOnChange).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          institution: '',
          degree: '',
          fieldOfStudy: '',
          startDate: '',
          endDate: '',
          isCurrent: false,
        }),
      ])
    );
  });

  it('should render education entries', () => {
    const education: EducationFormData[] = [
      {
        institution: 'Test University',
        degree: 'Bachelor',
        fieldOfStudy: 'CS',
        startDate: '2020-01-01',
        endDate: '2024-01-01',
        isCurrent: false,
      },
    ];
    
    render(<EducationSection {...defaultProps} education={education} />);
    
    expect(screen.getByDisplayValue('Test University')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Bachelor')).toBeInTheDocument();
    expect(screen.getByDisplayValue('CS')).toBeInTheDocument();
  });

  it('should remove education entry', () => {
    const education: EducationFormData[] = [
      {
        institution: 'Test University',
        degree: 'Bachelor',
        fieldOfStudy: 'CS',
        startDate: '2020-01-01',
        endDate: '2024-01-01',
        isCurrent: false,
      },
    ];
    
    render(<EducationSection {...defaultProps} education={education} />);
    
    const removeButton = screen.getByText(/Eliminar Educación/i);
    fireEvent.click(removeButton);
    
    expect(mockOnChange).toHaveBeenCalledWith([]);
  });

  it('should handle isCurrent checkbox', () => {
    const education: EducationFormData[] = [
      {
        institution: 'Test University',
        degree: 'Bachelor',
        fieldOfStudy: 'CS',
        startDate: '2020-01-01',
        endDate: '2024-01-01',
        isCurrent: false,
      },
    ];
    
    render(<EducationSection {...defaultProps} education={education} />);
    
    const checkbox = screen.getByLabelText(/Actualmente estudiando/i);
    fireEvent.click(checkbox);
    
    expect(mockOnChange).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          isCurrent: true,
          endDate: '',
        }),
      ])
    );
  });

  it('should disable endDate when isCurrent is true', () => {
    const education: EducationFormData[] = [
      {
        institution: 'Test University',
        degree: 'Bachelor',
        fieldOfStudy: 'CS',
        startDate: '2020-01-01',
        endDate: '',
        isCurrent: true,
      },
    ];
    
    render(<EducationSection {...defaultProps} education={education} />);
    
    const endDateInput = screen.getByLabelText(/Fecha de Fin/i);
    expect(endDateInput).toBeDisabled();
  });

  it('should display errors for education fields', () => {
    const education: EducationFormData[] = [
      {
        institution: '',
        degree: '',
        fieldOfStudy: '',
        startDate: '',
        endDate: '',
        isCurrent: false,
      },
    ];
    
    const errors: FormErrors = {
      'education.0.institution': 'Institution is required',
      'education.0.degree': 'Degree is required',
    };
    
    render(<EducationSection {...defaultProps} education={education} errors={errors} />);
    
    expect(screen.getByText('Institution is required')).toBeInTheDocument();
    expect(screen.getByText('Degree is required')).toBeInTheDocument();
  });
});
