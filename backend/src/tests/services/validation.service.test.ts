// src/tests/services/validation.service.test.ts
import { ValidationService } from '../../services/validation.service';
import { ValidationError, ConflictError } from '../../errors/custom.errors';
import { CreateEducationDTO, CreateWorkExperienceDTO } from '../../types/candidate.types';
import prisma from '../../config/prisma.config';

describe('ValidationService', () => {
  beforeEach(async () => {
    await prisma.candidate.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('validateUniqueEmail', () => {
    it('should not throw error when email is unique', async () => {
      await expect(
        ValidationService.validateUniqueEmail('unique@test.com', prisma)
      ).resolves.not.toThrow();
    });

    it('should throw ConflictError when email already exists', async () => {
      // Create a candidate first
      await prisma.candidate.create({
        data: {
          firstName: 'Test',
          lastName: 'User',
          email: 'existing@test.com'
        }
      });

      await expect(
        ValidationService.validateUniqueEmail('existing@test.com', prisma)
      ).rejects.toThrow(ConflictError);
    });
  });

  describe('validateDateRange', () => {
    it('should not throw error for valid date range', () => {
      const startDate = new Date('2015-09-01');
      const endDate = new Date('2019-06-30');

      expect(() => {
        ValidationService.validateDateRange(startDate, endDate, false, 'Test');
      }).not.toThrow();
    });

    it('should throw error when end date is before start date', () => {
      const startDate = new Date('2020-01-01');
      const endDate = new Date('2019-01-01');

      expect(() => {
        ValidationService.validateDateRange(startDate, endDate, false, 'Test');
      }).toThrow(ValidationError);
    });

    it('should throw error when isCurrent is true but endDate is not null', () => {
      const startDate = new Date('2019-01-01');
      const endDate = new Date('2020-01-01');

      expect(() => {
        ValidationService.validateDateRange(startDate, endDate, true, 'Test');
      }).toThrow(ValidationError);
      expect(() => {
        ValidationService.validateDateRange(startDate, endDate, true, 'Test');
      }).toThrow('actualmente');
    });

    it('should throw error when isCurrent is false but endDate is null', () => {
      const startDate = new Date('2019-01-01');

      expect(() => {
        ValidationService.validateDateRange(startDate, null, false, 'Test');
      }).toThrow(ValidationError);
      expect(() => {
        ValidationService.validateDateRange(startDate, null, false, 'Test');
      }).toThrow('obligatoria');
    });

    it('should throw error when start date is in the future', () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);

      expect(() => {
        ValidationService.validateDateRange(futureDate, null, true, 'Test');
      }).toThrow(ValidationError);
      expect(() => {
        ValidationService.validateDateRange(futureDate, null, true, 'Test');
      }).toThrow('futura');
    });

    it('should not throw error when isCurrent is true and endDate is null', () => {
      const startDate = new Date('2019-01-01');

      expect(() => {
        ValidationService.validateDateRange(startDate, null, true, 'Test');
      }).not.toThrow();
    });
  });

  describe('validateEducationDates', () => {
    it('should not throw error for valid education dates', () => {
      const education: CreateEducationDTO[] = [
        {
          institution: 'Test University',
          degree: 'Test Degree',
          startDate: '2015-09-01',
          endDate: '2019-06-30',
          isCurrent: false
        }
      ];

      expect(() => {
        ValidationService.validateEducationDates(education);
      }).not.toThrow();
    });

    it('should throw error for invalid education dates', () => {
      const education: CreateEducationDTO[] = [
        {
          institution: 'Test University',
          degree: 'Test Degree',
          startDate: '2020-01-01',
          endDate: '2019-01-01',
          isCurrent: false
        }
      ];

      expect(() => {
        ValidationService.validateEducationDates(education);
      }).toThrow(ValidationError);
    });

    it('should validate multiple education entries', () => {
      const education: CreateEducationDTO[] = [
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
          startDate: '2020-01-01',
          endDate: '2019-01-01', // Invalid
          isCurrent: false
        }
      ];

      expect(() => {
        ValidationService.validateEducationDates(education);
      }).toThrow(ValidationError);
    });
  });

  describe('validateWorkExperienceDates', () => {
    it('should not throw error for valid work experience dates', () => {
      const workExperience: CreateWorkExperienceDTO[] = [
        {
          company: 'Test Company',
          position: 'Developer',
          startDate: '2019-07-01',
          isCurrent: true
        }
      ];

      expect(() => {
        ValidationService.validateWorkExperienceDates(workExperience);
      }).not.toThrow();
    });

    it('should throw error for invalid work experience dates', () => {
      const workExperience: CreateWorkExperienceDTO[] = [
        {
          company: 'Test Company',
          position: 'Developer',
          startDate: '2020-01-01',
          endDate: '2019-01-01',
          isCurrent: false
        }
      ];

      expect(() => {
        ValidationService.validateWorkExperienceDates(workExperience);
      }).toThrow(ValidationError);
    });

    it('should include context in error message', () => {
      const workExperience: CreateWorkExperienceDTO[] = [
        {
          company: 'Test Company',
          position: 'Developer',
          startDate: '2020-01-01',
          endDate: '2019-01-01',
          isCurrent: false
        }
      ];

      expect(() => {
        ValidationService.validateWorkExperienceDates(workExperience);
      }).toThrow('Experiencia laboral 1');
    });
  });
});
