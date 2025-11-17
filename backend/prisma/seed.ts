import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  // Crear candidato de prueba
  const testCandidate = await prisma.candidate.create({
    data: {
      firstName: "María",
      lastName: "García",
      email: "maria.garcia@example.com",
      phone: "+34611223344",
      address: "Avenida de la Constitución 45, Sevilla",
      education: {
        create: {
          institution: "Universidad de Sevilla",
          degree: "Licenciatura en Administración de Empresas",
          fieldOfStudy: "Marketing",
          startDate: new Date("2014-09-01"),
          endDate: new Date("2018-06-30"),
          isCurrent: false
        }
      },
      workExperience: {
        create: {
          company: "Marketing Pro S.L.",
          position: "Marketing Manager",
          description: "Gestión de campañas digitales y estrategias de marketing online",
          startDate: new Date("2018-07-01"),
          endDate: new Date("2023-12-31"),
          isCurrent: false
        }
      }
    },
    include: {
      education: true,
      workExperience: true
    }
  });

  console.log('✅ Candidato de prueba creado:', {
    id: testCandidate.id,
    nombre: `${testCandidate.firstName} ${testCandidate.lastName}`,
    email: testCandidate.email,
    educacion: testCandidate.education.length,
    experiencia: testCandidate.workExperience.length
  });

  // Crear segundo candidato
  const testCandidate2 = await prisma.candidate.create({
    data: {
      firstName: "Juan",
      lastName: "Pérez",
      email: "juan.perez@example.com",
      phone: "+34612345678",
      address: "Calle Principal 123, Madrid",
      education: {
        create: [
          {
            institution: "Universidad Complutense de Madrid",
            degree: "Ingeniería Informática",
            fieldOfStudy: "Software",
            startDate: new Date("2015-09-01"),
            endDate: new Date("2019-06-30"),
            isCurrent: false
          },
          {
            institution: "ESIC Business School",
            degree: "Master en Data Science",
            fieldOfStudy: "Análisis de Datos",
            startDate: new Date("2020-09-01"),
            endDate: new Date("2021-06-30"),
            isCurrent: false
          }
        ]
      },
      workExperience: {
        create: [
          {
            company: "Tech Solutions S.L.",
            position: "Desarrollador Backend Junior",
            description: "Desarrollo de APIs REST con Node.js y PostgreSQL",
            startDate: new Date("2019-07-01"),
            endDate: new Date("2021-12-31"),
            isCurrent: false
          },
          {
            company: "DataTech Innovations",
            position: "Senior Backend Developer",
            description: "Arquitectura y desarrollo de microservicios escalables",
            startDate: new Date("2022-01-01"),
            isCurrent: true
          }
        ]
      }
    },
    include: {
      education: true,
      workExperience: true
    }
  });

  console.log('✅ Segundo candidato creado:', {
    id: testCandidate2.id,
    nombre: `${testCandidate2.firstName} ${testCandidate2.lastName}`,
    email: testCandidate2.email,
    educacion: testCandidate2.education.length,
    experiencia: testCandidate2.workExperience.length
  });

  // Estadísticas finales
  const totalCandidates = await prisma.candidate.count();
  const totalEducation = await prisma.education.count();
  const totalWorkExperience = await prisma.workExperience.count();

  console.log('\n📊 Estadísticas de la base de datos:');
  console.log(`   - Candidatos: ${totalCandidates}`);
  console.log(`   - Registros educativos: ${totalEducation}`);
  console.log(`   - Registros de experiencia: ${totalWorkExperience}`);
  console.log('\n🎉 Seed completado exitosamente!');
}

main()
  .catch((e) => {
    console.error('❌ Error durante el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
