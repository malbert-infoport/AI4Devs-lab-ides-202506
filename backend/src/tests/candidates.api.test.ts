// src/tests/candidates.api.test.ts
import request from 'supertest';
import { app } from '../index';
import prisma from '../config/prisma.config';

describe('POST /api/candidates', () => {
  // Limpiar base de datos antes de cada test
  beforeEach(async () => {
    await prisma.document.deleteMany();
    await prisma.workExperience.deleteMany();
    await prisma.education.deleteMany();
    await prisma.candidate.deleteMany();
  });

  // Cerrar conexión después de todos los tests
  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('Success cases', () => {
    it('should create a candidate with basic information (201)', async () => {
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@test.com'
      };

      const response = await request(app)
        .post('/api/candidates')
        .send(candidateData)
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.firstName).toBe('Juan');
      expect(response.body.lastName).toBe('Pérez');
      expect(response.body.email).toBe('juan.perez@test.com');
      expect(response.body.education).toEqual([]);
      expect(response.body.workExperience).toEqual([]);
      expect(response.body.documents).toEqual([]);
    });

    it('should create a candidate with complete information (201)', async () => {
      const candidateData = {
        firstName: 'María',
        lastName: 'García',
        email: 'maria.garcia@test.com',
        phone: '+34612345678',
        address: 'Calle Principal 123, Madrid',
        education: [
          {
            institution: 'Universidad Complutense de Madrid',
            degree: 'Ingeniería Informática',
            fieldOfStudy: 'Software',
            startDate: '2015-09-01',
            endDate: '2019-06-30',
            isCurrent: false
          }
        ],
        workExperience: [
          {
            company: 'Tech Solutions S.L.',
            position: 'Backend Developer',
            description: 'Desarrollo de APIs REST con Node.js',
            startDate: '2019-07-01',
            isCurrent: true
          }
        ]
      };

      const response = await request(app)
        .post('/api/candidates')
        .send(candidateData)
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.email).toBe('maria.garcia@test.com');
      expect(response.body.phone).toBe('+34612345678');
      expect(response.body.education).toHaveLength(1);
      expect(response.body.education[0].institution).toBe('Universidad Complutense de Madrid');
      expect(response.body.workExperience).toHaveLength(1);
      expect(response.body.workExperience[0].company).toBe('Tech Solutions S.L.');
      expect(response.body.workExperience[0].isCurrent).toBe(true);
    });

    it('should create a candidate with optional fields as null', async () => {
      const candidateData = {
        firstName: 'Carlos',
        lastName: 'Rodríguez',
        email: 'carlos.rodriguez@test.com'
      };

      const response = await request(app)
        .post('/api/candidates')
        .send(candidateData)
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(201);
      expect(response.body.phone).toBeNull();
      expect(response.body.address).toBeNull();
    });
  });

  describe('Validation errors (400)', () => {
    it('should return 400 when firstName is missing', async () => {
      const response = await request(app)
        .post('/api/candidates')
        .send({
          lastName: 'Pérez',
          email: 'test@example.com'
        })
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Validation Error');
      expect(response.body.details).toBeDefined();
      expect(response.body.details.length).toBeGreaterThan(0);
    });

    it('should return 400 when lastName is missing', async () => {
      const response = await request(app)
        .post('/api/candidates')
        .send({
          firstName: 'Juan',
          email: 'test@example.com'
        })
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Validation Error');
    });

    it('should return 400 when email is missing', async () => {
      const response = await request(app)
        .post('/api/candidates')
        .send({
          firstName: 'Juan',
          lastName: 'Pérez'
        })
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Validation Error');
    });

    it('should return 400 when email format is invalid', async () => {
      const response = await request(app)
        .post('/api/candidates')
        .send({
          firstName: 'Juan',
          lastName: 'Pérez',
          email: 'invalid-email'
        })
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Validation Error');
    });

    it('should return 400 when phone format is invalid', async () => {
      const response = await request(app)
        .post('/api/candidates')
        .send({
          firstName: 'Juan',
          lastName: 'Pérez',
          email: 'juan@test.com',
          phone: 'invalid-phone'
        })
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Validation Error');
    });
  });

  describe('Business logic validation errors (400)', () => {
    it('should return 400 when education end date is before start date', async () => {
      const candidateData = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test.date@example.com',
        education: [
          {
            institution: 'Test University',
            degree: 'Test Degree',
            startDate: '2020-01-01',
            endDate: '2019-01-01',
            isCurrent: false
          }
        ]
      };

      const response = await request(app)
        .post('/api/candidates')
        .send(candidateData)
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body.statusCode).toBe(400);
      expect(response.body.message).toContain('fecha de inicio');
    });

    it('should return 400 when work experience end date is before start date', async () => {
      const candidateData = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test.work@example.com',
        workExperience: [
          {
            company: 'Test Company',
            position: 'Test Position',
            startDate: '2020-01-01',
            endDate: '2019-01-01',
            isCurrent: false
          }
        ]
      };

      const response = await request(app)
        .post('/api/candidates')
        .send(candidateData)
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body.statusCode).toBe(400);
    });

    it('should return 400 when isCurrent is true but endDate is not null', async () => {
      const candidateData = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test.current@example.com',
        education: [
          {
            institution: 'Test University',
            degree: 'Test Degree',
            startDate: '2019-01-01',
            endDate: '2020-01-01',
            isCurrent: true
          }
        ]
      };

      const response = await request(app)
        .post('/api/candidates')
        .send(candidateData)
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('actualmente');
    });
  });

  describe('Conflict errors (409)', () => {
    it('should return 409 when email already exists', async () => {
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'duplicate@test.com'
      };

      // Create first candidate
      await request(app)
        .post('/api/candidates')
        .send(candidateData)
        .set('Content-Type', 'application/json');

      // Try to create second candidate with same email
      const response = await request(app)
        .post('/api/candidates')
        .send(candidateData)
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(409);
      expect(response.body.error).toBe('ConflictError');
      expect(response.body.message).toContain('email');
      expect(response.body.message).toContain('registrado');
    });
  });

  describe('File upload', () => {
    it('should accept multipart/form-data with file', async () => {
      const response = await request(app)
        .post('/api/candidates')
        .field('firstName', 'Juan')
        .field('lastName', 'Pérez')
        .field('email', 'juan.file@test.com')
        .attach('cvFile', Buffer.from('fake pdf content'), {
          filename: 'test-cv.pdf',
          contentType: 'application/pdf'
        });

      expect(response.status).toBe(201);
      expect(response.body.documents).toHaveLength(1);
      expect(response.body.documents[0].fileName).toBe('test-cv.pdf');
      expect(response.body.documents[0].documentType).toBe('CV');
    });

    it('should accept multipart/form-data with JSON arrays', async () => {
      const educationJson = JSON.stringify([
        {
          institution: 'Test University',
          degree: 'Test Degree',
          startDate: '2015-09-01',
          endDate: '2019-06-30',
          isCurrent: false
        }
      ]);

      const response = await request(app)
        .post('/api/candidates')
        .field('firstName', 'María')
        .field('lastName', 'García')
        .field('email', 'maria.multipart@test.com')
        .field('education', educationJson);

      expect(response.status).toBe(201);
      expect(response.body.education).toHaveLength(1);
      expect(response.body.education[0].institution).toBe('Test University');
    });
  });

  describe('Response structure', () => {
    it('should return properly formatted response with all fields', async () => {
      const candidateData = {
        firstName: 'Test',
        lastName: 'Response',
        email: 'test.response@example.com',
        phone: '+34600000000',
        address: 'Test Address 123'
      };

      const response = await request(app)
        .post('/api/candidates')
        .send(candidateData)
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('firstName');
      expect(response.body).toHaveProperty('lastName');
      expect(response.body).toHaveProperty('email');
      expect(response.body).toHaveProperty('phone');
      expect(response.body).toHaveProperty('address');
      expect(response.body).toHaveProperty('education');
      expect(response.body).toHaveProperty('workExperience');
      expect(response.body).toHaveProperty('documents');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      
      // Verify date formats (ISO 8601)
      expect(response.body.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
      expect(response.body.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });
  });
});
