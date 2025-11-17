# IDE: Visual Studio Code + Github Copilot

# Primero he definido los agentes con los siguientes prompts

Quiero que completes #file:backend-node.agent.md indicando que dicho agente debe ser un programador de backend de node experto en la versión de que dispone este proyecto. Completalo de una forma muy específica como lo requeriría cualquier modelo para empezar a trabajar con este agente.

Quiero que hagas lo mismo para completar el archivo #file:frontend-react.agent.md pero un experto desarrollador de frontend con react en la versión definida en este proyecto. Se lo suficientemente preciso para que para cualquier modelo que haga uso de este agente funcione de forma adecuada.

Quiero que completes #file:database-postgres.agent.md con la información de un experto en base de datos postgres en la versión utilizada en este proyecto. DEbe estar perfectamente especificado para que cualquier modelo sea capaz de utilizar este agente de forma adecuada.

# Spec de BBDD, implementación y documentación de BBDD para Backend developer

@database-postgres quiero que documentes las especificaciones técnicas y funcionales para poder crear los esquemas de base de datos y lanzamiento de migraciones necesarias sobre la base de datos postgres configurada en este proyecto que soporten la funcionalidad definida @HU001 - Añadir Candidato al Sistema.md. Crea un documento en /docs/SPEC001 - Diseño de BBDD

@database-postgres quiero que implementes la especificación #file:SPEC001 - Diseño de BBDD.md y me indiques los pasos necesarios a realizar y comandos a ejecutar para preparar el entorno de base  de datos con postgres necesario para que pueda continuar con el desarrollo de backend

@database-postgres genera la documentación específica y detallada para que el desarrollador de backend sea capaz de implementar sus desarrollo sin ningún tipo de problema. Para ello crea el /docs/DOC001 - Diseño de BBDD.md

--> Detectado problema
@database-postgres en el proyecto me aparecen algunos errores en el archivo #file:seed.ts en algunas propiedades de prisma que parece que no existen. Corrigelo.

# Spec de Backend, implementación, tests y documentación para Frontend Developer

@backend-node quiero que generes un documento de especificaciones técnicas y funcionales dentro de /docs/SPEC002 - Backend para añadir candidato al sistema. Este documento se basará en la #file:HU001 - Añadir Candidato al Sistema.md  y extraerá todas las necesidades de implementación del backend para poder realziar esta funcionalidad. Deberá apoyarse en la documnetación de BBDD #file:DOC001 - Documentación de BBDD.md 

@backend-role implementa la funcionalidad definida en #file:SPEC001-2 - Backend - Añadir Candidato al Sistema.md

@backend-node genera los tests necesarios para garantizar la funcionalidad implementada.

@backend-node genera la documentación completa del api desarrollada para que el desarrollador de frontend pueda implementar su funcionalidad sin problemas. Genera esta documentación en /docs/DOC001-2 - Backend - Añadir Candidato Al Sistema.md

# Spec de Frontend

@frontend-react documenta las especificaciones técnicas y funcionales necesarias en /docs/SPEC001-3 - Frontend - Añadir Candidato al Sistema.md para poder implementar el frontend en react para la #file:HU001 - Añadir Candidato al Sistema.md apoyandose en la documentación de las apis de backend documentadas en #DOC001-2 - Backend - Añadir Candiadto al Sistema.md

--> Error, tamaño demasiado grande para el copiloto. Se le solicita un prompt que permita reducir al máximo la documentación necesaria para que sea usada por una IA. El prompt que se queda es este:

Quiero que generes un documento IA-friendly con el nombre:

SPEC001-3 - Frontend - Añadir Candidato al Sistema.md

El documento debe seguir estrictamente criterios de documentación mínima para IA:
- Muy estructurado
- Declarativo
- Compacto
- Sin narrativa
- Con reglas claras
- Con ejemplos breves si aportan claridad
- Máximo 400–700 palabras

El objetivo es crear un SPEC de FRONTEND basado en:

1) La historia de usuario incluida como archivo:
#file:HU001 - Añadir Candidato al Sistema.md

2) La documentación del backend incluida como referencia:
@DOC001-2 - Backend - Añadir Candidato Al Sistema.md

Quiero un SPEC de frontend (React) que incluya únicamente:
- CONTEXTO resumido
- OBJETIVOS del frontend
- INPUTS esperados (form fields)
- OUTPUTS esperados (payload API)
- REGLAS funcionales del frontend
- VALIDACIONES
- FLUJOS UI mínimos
- STATES esenciales
- ENDPOINTS del backend que deben consumirse (resumidos y alineados con DOC001-2)
- ERRORES y cómo gestionarlos en frontend
- EJEMPLO de payload breve
- SIN detalles de implementación ni CSS

El estilo debe ser propio de documentación para agentes de IA:
- Secciones cortas
- Listas con bullets
- Tablas compactas si aplica
- Sin texto narrativo innecesario
- Nada superfluo

Genera solamente el contenido del archivo SPEC001-3.

## Implementación del frontend
@frontend-react implementa la funcionalidad de front para la historia de usaurio #file:HU001 - Añadir Candidato al Sistema.md  y documentación de backend #file:DOC001-2 - Backend - Añadir Candidato al Sistema.md  basada e la especificación de front #file:SPEC001-3 - Frontend - Añadir Candidato al Sistema.md

--> Detección de dos bugs en interfaz. Se le solicita la corrección.

@forntend-react he detectado dos bugs en el interfaz. Cuando pincho en Actualmente estudiando o en Actualmente trabajando aquí no se me queda marcado el check para evitar que ponga la fecha de fin y al guardar al no estar marcado me da error de no poner fecha fin.

