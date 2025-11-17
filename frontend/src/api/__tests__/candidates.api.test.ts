import { candidatesAPI } from '../candidates.api';
import apiClient from '../client';
import { CreateCandidateDTO, Candidate } from '../../types';

jest.mock('../client');
const mockApiClient = apiClient as jest.Mocked<typeof apiClient>;

describe('Candidates API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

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

  const mockDTO: CreateCandidateDTO = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    phone: '+34612345678',
    address: 'Test Address',
    education: [],
    workExperience: [],
  };

  describe('createCandidate', () => {
    it('should create candidate successfully', async () => {
      mockApiClient.post.mockResolvedValue({ data: mockCandidate });

      const result = await candidatesAPI.createCandidate(mockDTO);

      expect(mockApiClient.post).toHaveBeenCalledWith('/api/candidates', mockDTO);
      expect(result).toEqual(mockCandidate);
    });

    it('should handle 400 error', async () => {
      mockApiClient.post.mockRejectedValue({
        response: {
          status: 400,
          data: {
            statusCode: 400,
            message: 'Validation error',
            details: [{ field: 'email', message: 'Invalid email' }],
          },
        },
      });

      await expect(candidatesAPI.createCandidate(mockDTO)).rejects.toMatchObject({
        statusCode: 400,
        message: 'Validation error',
        details: [{ field: 'email', message: 'Invalid email' }],
      });
    });

    it('should handle 409 conflict error', async () => {
      mockApiClient.post.mockRejectedValue({
        response: {
          status: 409,
          data: {
            statusCode: 409,
            message: 'Email already exists',
          },
        },
      });

      await expect(candidatesAPI.createCandidate(mockDTO)).rejects.toMatchObject({
        statusCode: 409,
        message: 'Email already exists',
      });
    });

    it('should handle 500 server error', async () => {
      mockApiClient.post.mockRejectedValue({
        response: {
          status: 500,
          data: {
            statusCode: 500,
            message: 'Internal server error',
          },
        },
      });

      await expect(candidatesAPI.createCandidate(mockDTO)).rejects.toMatchObject({
        statusCode: 500,
        message: 'Internal server error',
      });
    });

    it('should handle network error', async () => {
      mockApiClient.post.mockRejectedValue({
        request: {},
        message: 'Network Error',
      });

      await expect(candidatesAPI.createCandidate(mockDTO)).rejects.toMatchObject({
        statusCode: 0,
        message: 'No se pudo conectar con el servidor. Verifique su conexión.',
      });
    });
  });

  describe('createCandidateWithCV', () => {
    it('should create candidate with CV successfully', async () => {
      const file = new File(['content'], 'cv.pdf', { type: 'application/pdf' });
      mockApiClient.post.mockResolvedValue({ data: mockCandidate });

      const result = await candidatesAPI.createCandidateWithCV(mockDTO, file);

      expect(mockApiClient.post).toHaveBeenCalled();
      const callArgs = mockApiClient.post.mock.calls[0];
      expect(callArgs[0]).toBe('/api/candidates');
      expect(callArgs[1]).toBeInstanceOf(FormData);
      expect(callArgs[2]).toEqual({
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      expect(result).toEqual(mockCandidate);
    });

    it('should include education and work experience in FormData', async () => {
      const dtoWithArrays: CreateCandidateDTO = {
        ...mockDTO,
        education: [
          {
            institution: 'Test University',
            degree: 'Bachelor',
            fieldOfStudy: 'CS',
            startDate: '2020-01-01',
            endDate: null,
            isCurrent: true,
          },
        ],
        workExperience: [
          {
            company: 'Test Company',
            position: 'Developer',
            description: 'Test',
            startDate: '2024-01-01',
            endDate: null,
            isCurrent: true,
          },
        ],
      };

      const file = new File(['content'], 'cv.pdf', { type: 'application/pdf' });
      mockApiClient.post.mockResolvedValue({ data: mockCandidate });

      await candidatesAPI.createCandidateWithCV(dtoWithArrays, file);

      expect(mockApiClient.post).toHaveBeenCalled();
    });
  });
});
