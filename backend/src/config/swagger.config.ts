// src/config/swagger.config.ts
import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'LTI ATS API',
      version: '1.0.0',
      description: 'API del Sistema de Seguimiento de Candidatos (ATS) de LTI',
      contact: {
        name: 'Equipo de Desarrollo',
        email: 'dev@lti.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3010',
        description: 'Servidor de Desarrollo'
      }
    ],
    components: {
      schemas: {
        Candidate: {
          type: 'object',
          required: ['firstName', 'lastName', 'email'],
          properties: {
            id: { type: 'integer', example: 1 },
            firstName: { type: 'string', example: 'Juan' },
            lastName: { type: 'string', example: 'Pérez García' },
            email: { type: 'string', format: 'email', example: 'juan.perez@example.com' },
            phone: { type: 'string', example: '+34612345678', nullable: true },
            address: { type: 'string', example: 'Calle Principal 123, Madrid', nullable: true },
            education: { type: 'array', items: { $ref: '#/components/schemas/Education' } },
            workExperience: { type: 'array', items: { $ref: '#/components/schemas/WorkExperience' } },
            documents: { type: 'array', items: { $ref: '#/components/schemas/Document' } },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Education: {
          type: 'object',
          required: ['institution', 'degree', 'startDate', 'isCurrent'],
          properties: {
            id: { type: 'integer' },
            institution: { type: 'string', example: 'Universidad Complutense' },
            degree: { type: 'string', example: 'Ingeniería Informática' },
            fieldOfStudy: { type: 'string', example: 'Software', nullable: true },
            startDate: { type: 'string', format: 'date', example: '2015-09-01' },
            endDate: { type: 'string', format: 'date', example: '2019-06-30', nullable: true },
            isCurrent: { type: 'boolean', example: false }
          }
        },
        WorkExperience: {
          type: 'object',
          required: ['company', 'position', 'startDate', 'isCurrent'],
          properties: {
            id: { type: 'integer' },
            company: { type: 'string', example: 'Tech Solutions S.L.' },
            position: { type: 'string', example: 'Backend Developer' },
            description: { type: 'string', example: 'Desarrollo de APIs REST', nullable: true },
            startDate: { type: 'string', format: 'date', example: '2019-07-01' },
            endDate: { type: 'string', format: 'date', nullable: true },
            isCurrent: { type: 'boolean', example: true }
          }
        },
        Document: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            fileName: { type: 'string', example: 'CV_Juan_Perez.pdf' },
            fileType: { type: 'string', example: 'application/pdf' },
            fileSize: { type: 'integer', example: 524288 },
            documentType: { type: 'string', enum: ['CV', 'COVER_LETTER', 'CERTIFICATE', 'OTHER'] },
            uploadedAt: { type: 'string', format: 'date-time' }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            error: { type: 'string', example: 'Validation Error' },
            message: { type: 'string', example: 'Los datos proporcionados no son válidos' },
            statusCode: { type: 'integer', example: 400 },
            details: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string', example: 'email' },
                  message: { type: 'string', example: 'Email es obligatorio' }
                }
              }
            },
            timestamp: { type: 'string', format: 'date-time' },
            path: { type: 'string', example: '/api/candidates' }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts']
};

export const swaggerSpec = swaggerJsdoc(options);
