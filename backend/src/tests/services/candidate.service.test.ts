// src/tests/services/candidate.service.test.ts
import { CandidateService } from '../../services/candidate.service';
import { ValidationService } from '../../services/validation.service';
import prisma from '../../config/prisma.config';
import { ConflictError, ValidationError } from '../../errors/custom.errors';

const candidateService = new CandidateService(prisma);

describe('CandidateService', () => {
  beforeEach(async () => {
    // Limpiar base de datos antes de cada test
    await prisma.document.deleteMany();
    await prisma.workExperience.deleteMany();
    await prisma.education.deleteMany();
    await prisma.candidate.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('createCandidate', () => {
    it('should create a candidate with basic information', async () => {
      const data = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.service.test@example.com',
        phone: '+34612345678'
      };

      const result = await candidateService.createCandidate(data);

      expect(result).toBeDefined();
      expect(result.id).toBeGreaterThan(0);
      expect(result.email).toBe(data.email);
      expect(result.firstName).toBe(data.firstName);
      expect(result.lastName).toBe(data.lastName);
      expect(result.phone).toBe(data.phone);
    });

    it('should create a candidate with education', async () => {
      const data = {
        firstName: 'María',
        lastName: 'García',
        email: 'maria.service.test@example.com',
        education: [
          {
            institution: 'Test University',
            degree: 'Test Degree',
            startDate: '2015-09-01',
            endDate: '2019-06-30',
            isCurrent: false
          }
        ]
      };

      const result = await candidateService.createCandidate(data);

      expect(result.education).toHaveLength(1);
      expect(result.education[0].institution).toBe('Test University');
      expect(result.education[0].degree).toBe('Test Degree');
      expect(result.education[0].isCurrent).toBe(false);
    });

    it('should create a candidate with work experience', async () => {
      const data = {
        firstName: 'Carlos',
        lastName: 'Rodríguez',
        email: 'carlos.service.test@example.com',
        workExperience: [
          {
            company: 'Tech Corp',
            position: 'Developer',
            description: 'Software development',
            startDate: '2019-07-01',
            isCurrent: true
          }
        ]
      };

      const result = await candidateService.createCandidate(data);

      expect(result.workExperience).toHaveLength(1);
      expect(result.workExperience[0].company).toBe('Tech Corp');
      expect(result.workExperience[0].isCurrent).toBe(true);
      expect(result.workExperience[0].endDate).toBeNull();
    });

    it('should throw ConflictError when email is duplicated', async () => {
      const data = {
        firstName: 'Test',
        lastName: 'User',
        email: 'duplicate.service@example.com'
      };

      await candidateService.createCandidate(data);

      await expect(
        candidateService.createCandidate(data)
      ).rejects.toThrow(ConflictError);
    });

    it('should throw ValidationError when education dates are invalid', async () => {
      const data = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test.edu.dates@example.com',
        education: [
          {
            institution: 'Test',
            degree: 'Test',
            startDate: '2020-01-01',
            endDate: '2019-01-01',
            isCurrent: false
          }
        ]
      };

      await expect(
        candidateService.createCandidate(data)
      ).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError when work experience dates are invalid', async () => {
      const data = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test.work.dates@example.com',
        workExperience: [
          {
            company: 'Test',
            position: 'Test',
            startDate: '2020-01-01',
            endDate: '2019-01-01',
            isCurrent: false
          }
        ]
      };

      await expect(
        candidateService.createCandidate(data)
      ).rejects.toThrow(ValidationError);
    });

    it('should create candidate with multiple education entries', async () => {
      const data = {
        firstName: 'Test',
        lastName: 'Multiple',
        email: 'test.multiple@example.com',
        education: [
          {
            institution: 'University 1',
            degree: 'Bachelor',
            startDate: '2010-09-01',
            endDate: '2014-06-30',
            isCurrent: false
          },
          {
            institution: 'University 2',
            degree: 'Master',
            startDate: '2014-09-01',
            endDate: '2016-06-30',
            isCurrent: false
          }
        ]
      };

      const result = await candidateService.createCandidate(data);

      expect(result.education).toHaveLength(2);
      expect(result.education[0].institution).toBe('University 2'); // Ordenado por fecha descendente
    });

    it('should handle optional fields correctly', async () => {
      const data = {
        firstName: 'Test',
        lastName: 'Optional',
        email: 'test.optional@example.com'
      };

      const result = await candidateService.createCandidate(data);

      expect(result.phone).toBeNull();
      expect(result.address).toBeNull();
      expect(result.education).toEqual([]);
      expect(result.workExperience).toEqual([]);
    });
  });
});
