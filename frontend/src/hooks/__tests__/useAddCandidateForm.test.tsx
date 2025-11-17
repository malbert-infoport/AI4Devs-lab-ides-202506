import { renderHook, act, waitFor } from '@testing-library/react';
import { useAddCandidateForm } from '../useAddCandidateForm';
import { candidatesAPI } from '../../api/candidates.api';
import { Candidate } from '../../types';

// Mock de la API
jest.mock('../../api/candidates.api', () => ({
  candidatesAPI: {
    createCandidate: jest.fn(),
    createCandidateWithCV: jest.fn(),
  },
}));

const mockAPI = candidatesAPI as jest.Mocked<typeof candidatesAPI>;

describe('useAddCandidateForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with default values', () => {
    const { result } = renderHook(() => useAddCandidateForm());

    expect(result.current.formData.firstName).toBe('');
    expect(result.current.formData.lastName).toBe('');
    expect(result.current.formData.email).toBe('');
    expect(result.current.formData.education).toEqual([]);
    expect(result.current.formData.workExperience).toEqual([]);
    expect(result.current.cvFile).toBeNull();
    expect(result.current.errors).toEqual({});
    expect(result.current.loading).toBe(false);
    expect(result.current.submitStatus).toBe('idle');
  });

  it('should update form field', () => {
    const { result } = renderHook(() => useAddCandidateForm());

    act(() => {
      result.current.updateField('firstName', 'John');
    });

    expect(result.current.formData.firstName).toBe('John');
  });

  it('should update education array', () => {
    const { result } = renderHook(() => useAddCandidateForm());

    const education = [
      {
        institution: 'Test University',
        degree: 'Bachelor',
        fieldOfStudy: 'CS',
        startDate: '2020-01-01',
        endDate: '2024-01-01',
        isCurrent: false,
      },
    ];

    act(() => {
      result.current.updateEducation(education);
    });

    expect(result.current.formData.education).toEqual(education);
  });

  it('should update work experience array', () => {
    const { result } = renderHook(() => useAddCandidateForm());

    const workExperience = [
      {
        company: 'Test Company',
        position: 'Developer',
        description: 'Test',
        startDate: '2024-01-01',
        endDate: '',
        isCurrent: true,
      },
    ];

    act(() => {
      result.current.updateWorkExperience(workExperience);
    });

    expect(result.current.formData.workExperience).toEqual(workExperience);
  });

  it('should set CV file', () => {
    const { result } = renderHook(() => useAddCandidateForm());
    const file = new File(['content'], 'cv.pdf', { type: 'application/pdf' });

    act(() => {
      result.current.setCvFile(file);
    });

    expect(result.current.cvFile).toBe(file);
  });

  it('should handle validation errors on submit', async () => {
    const { result } = renderHook(() => useAddCandidateForm());

    // Form vacío - debería fallar validación
    await act(async () => {
      const event = { preventDefault: jest.fn() } as any;
      try {
        await result.current.handleSubmit(event);
      } catch (error) {
        // Expected
      }
    });

    await waitFor(() => {
      expect(result.current.errors).not.toEqual({});
      expect(result.current.submitStatus).toBe('error');
    });
  });

  it('should submit form successfully without CV', async () => {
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

    const { result } = renderHook(() => useAddCandidateForm());

    act(() => {
      result.current.updateField('firstName', 'John');
      result.current.updateField('lastName', 'Doe');
      result.current.updateField('email', 'john@example.com');
      result.current.updateField('phone', '+34612345678');
      result.current.updateField('address', 'Test Address');
    });

    await act(async () => {
      const event = { preventDefault: jest.fn() } as any;
      await result.current.handleSubmit(event);
    });

    await waitFor(() => {
      expect(mockAPI.createCandidate).toHaveBeenCalled();
      expect(result.current.submitStatus).toBe('success');
      expect(result.current.loading).toBe(false);
    });
  });

  it('should submit form successfully with CV', async () => {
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

    mockAPI.createCandidateWithCV.mockResolvedValue(mockCandidate);

    const { result } = renderHook(() => useAddCandidateForm());
    const file = new File(['content'], 'cv.pdf', { type: 'application/pdf' });

    act(() => {
      result.current.updateField('firstName', 'John');
      result.current.updateField('lastName', 'Doe');
      result.current.updateField('email', 'john@example.com');
      result.current.setCvFile(file);
    });

    await act(async () => {
      const event = { preventDefault: jest.fn() } as any;
      await result.current.handleSubmit(event);
    });

    await waitFor(() => {
      expect(mockAPI.createCandidateWithCV).toHaveBeenCalled();
      expect(result.current.submitStatus).toBe('success');
    });
  });

  it('should handle API errors', async () => {
    mockAPI.createCandidate.mockRejectedValue({
      statusCode: 500,
      message: 'Server error',
    });

    const { result } = renderHook(() => useAddCandidateForm());

    act(() => {
      result.current.updateField('firstName', 'John');
      result.current.updateField('lastName', 'Doe');
      result.current.updateField('email', 'john@example.com');
    });

    await act(async () => {
      const event = { preventDefault: jest.fn() } as any;
      await result.current.handleSubmit(event);
    });

    await waitFor(() => {
      expect(result.current.submitStatus).toBe('error');
      expect(result.current.errors.submit).toBeDefined();
    });
  });

  it('should reset form', () => {
    const { result } = renderHook(() => useAddCandidateForm());

    act(() => {
      result.current.updateField('firstName', 'John');
      result.current.updateField('email', 'john@example.com');
      result.current.reset();
    });

    expect(result.current.formData.firstName).toBe('');
    expect(result.current.formData.email).toBe('');
    expect(result.current.errors).toEqual({});
    expect(result.current.cvFile).toBeNull();
  });

  it('should clear field error when field is updated', () => {
    const { result } = renderHook(() => useAddCandidateForm());

    // Simular que hay un error en firstName
    act(() => {
      result.current.updateField('firstName', '');
    });

    // Luego corregir el campo
    act(() => {
      result.current.updateField('firstName', 'John');
    });

    expect(result.current.errors.firstName).toBeUndefined();
  });
});
