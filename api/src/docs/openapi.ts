import {
  appointmentPaths,
  appointmentSchemas,
  appointmentResponses,
} from './appointments.openapi.js';
import { calendarPaths, calendarSchemas } from './calendar.openapi.js';
import { dashboardPaths, dashboardSchemas } from './dashboard.openapi.js';
import {
  notificationPaths,
  notificationSchemas,
  notificationResponses,
} from './notifications.openapi.js';

const professionalProperties = {
  name: {
    type: 'string',
    minLength: 1,
    maxLength: 150,
    example: 'Dra. Laura Pérez',
  },
  type: {
    $ref: '#/components/schemas/ProfessionalType',
  },
  phone: {
    type: 'string',
    minLength: 1,
    maxLength: 40,
    description: 'Teléfono con código de país, espacios, guiones o paréntesis.',
    example: '+54 9 11 5555-1234',
  },
  address: {
    type: 'string',
    minLength: 1,
    maxLength: 250,
    example: 'Calle 10 456',
  },
  email: {
    type: 'string',
    format: 'email',
    maxLength: 254,
    nullable: true,
    example: 'laura@example.com',
  },
  website: {
    type: 'string',
    format: 'uri',
    maxLength: 2048,
    nullable: true,
    description: 'Sitio web con protocolo HTTP o HTTPS.',
    example: 'https://example.com',
  },
  notes: {
    type: 'string',
    maxLength: 1000,
    nullable: true,
    example: 'Veterinaria de confianza',
  },
};

export const openApiSpec = {
  openapi: '3.0.3',

  info: {
    title: 'Pet Health Tracker API',
    version: '1.0.0',
    description: `
API REST para la gestión de mascotas, historial clínico,
nutrición y profesionales veterinarios.

Los endpoints protegidos requieren autenticación mediante JWT Bearer.
Los tokens emitidos antes de un restablecimiento exitoso de contraseña
dejan de ser válidos y las rutas privadas responden 401 INVALID_TOKEN.

Base de API: /api/v1
  `,
  },

  servers: [
    {
      url: '/',
      description: 'Servidor local o entorno desplegado',
    },
  ],

  tags: [
    {
      name: 'Health',
      description: 'Estado del servidor',
    },
    {
      name: 'Authentication',
      description: 'Registro, inicio de sesión y recuperación de contraseña',
    },
    {
      name: 'Pets',
      description: 'Gestión de mascotas del usuario autenticado',
    },
    {
      name: 'Nutrition',
      description: 'Gestión de planes nutricionales de las mascotas',
    },
    {
      name: 'HealthRecords',
      description: 'Historial médico, vacunas, desparasitaciones y visitas',
    },
    {
      name: 'Professionals',
      description: 'Gestión de profesionales y clínicas veterinarias',
    },
    {
      name: 'Appointments',
      description: 'Gestión de turnos veterinarios',
    },
    {
      name: 'Events',
      description:
        'Eventos y recordatorios unificados de registros médicos, turnos y nutrición',
    },
    {
      name: 'Calendar',
      description: 'Consulta de eventos del calendario',
    },
    {
      name: 'Notifications',
      description: 'Notificaciones y avisos del usuario autenticado',
    },
    {
      name: 'Dashboard',
      description: 'Resumen consolidado de mascotas, alertas y recordatorios',
    },
  ],

  paths: {
    ...appointmentPaths,
    ...calendarPaths,
    ...notificationPaths,
    ...dashboardPaths,
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Verificar estado del servidor',
        description: 'Comprueba que la API se encuentra funcionando.',
        operationId: 'getHealth',
        responses: {
          '200': {
            description: 'Servidor funcionando correctamente',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/HealthResponse',
                },
                example: {
                  status: 'ok',
                  message: 'Pet Health Tracker API is running',
                  environment: 'development',
                },
              },
            },
          },
        },
      },
    },

    '/api/v1/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Registrar usuario',
        description: 'Crea una cuenta y devuelve un token JWT.',
        operationId: 'registerUser',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/RegisterRequest',
              },
              example: {
                name: 'Ana Pérez',
                email: 'ana@example.com',
                password: 'Password123',
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Usuario registrado correctamente',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/AuthResponse',
                },
              },
            },
          },
          '400': {
            $ref: '#/components/responses/ValidationError',
          },
          '409': {
            $ref: '#/components/responses/EmailAlreadyRegistered',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },

    '/api/v1/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Iniciar sesión',
        description: 'Autentica al usuario y devuelve un token JWT.',
        operationId: 'loginUser',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/LoginRequest',
              },
              example: {
                email: 'ana@example.com',
                password: 'Password123',
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Inicio de sesión exitoso',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/AuthResponse',
                },
              },
            },
          },
          '400': {
            $ref: '#/components/responses/ValidationError',
          },
          '401': {
            $ref: '#/components/responses/InvalidCredentials',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },

    '/api/v1/auth/forgot-password': {
      post: {
        tags: ['Authentication'],
        summary: 'Solicitar recuperación de contraseña',
        description:
          'Solicita un enlace para restablecer la contraseña. La respuesta es genérica para evitar revelar si el correo está registrado. Solicitar el enlace no invalida las sesiones activas.',
        operationId: 'forgotPassword',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email'],
                properties: {
                  email: {
                    type: 'string',
                    format: 'email',
                    example: 'usuario@email.com',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Solicitud procesada',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: {
                      type: 'string',
                      example:
                        'Si el correo está registrado, recibirás instrucciones para restablecer tu contraseña.',
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Datos inválidos',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },

    '/api/v1/auth/reset-password': {
      post: {
        tags: ['Authentication'],
        summary: 'Restablecer contraseña',
        description:
          'Permite establecer una nueva contraseña utilizando un token válido, vigente y de un solo uso. Un restablecimiento exitoso invalida todos los JWT emitidos anteriormente para el usuario; esos tokens reciben 401 INVALID_TOKEN. Los intentos fallidos no invalidan sesiones legítimas y las sesiones de otros usuarios no se ven afectadas.',
        operationId: 'resetPassword',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['token', 'newPassword'],
                properties: {
                  token: {
                    type: 'string',
                    example: 'a1b2c3d4e5f6...',
                  },
                  newPassword: {
                    type: 'string',
                    minLength: 8,
                    maxLength: 50,
                    example: 'NuevaClave123',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description:
              'Contraseña restablecida correctamente. Las sesiones anteriores del usuario quedan invalidadas.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: {
                      type: 'string',
                      example: 'La contraseña se restableció correctamente',
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Token inválido, expirado o datos incorrectos',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },

    '/api/v1/pets': {
      post: {
        tags: ['Pets'],
        summary: 'Registrar una mascota',
        description:
          'Crea una mascota asociada al usuario autenticado. Permite registrar antecedentes de salud opcionales sin crear registros médicos.',
        operationId: 'createPet',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/CreatePetRequest',
              },
              example: {
                name: 'Luna',
                species: 'Perro',
                breed: 'Golden Retriever',
                ageInMonths: 36,
                weight: 25.5,
                photoUrl:
                  'https://res.cloudinary.com/example/image/upload/luna.jpg',
                healthBackground: {
                  conditions: [
                    {
                      name: 'Dermatitis',
                      diagnosedAt: '2026-04',
                      status: 'CONTROLLED',
                      notes: 'Controlada con seguimiento veterinario',
                    },
                  ],
                  allergies: ['Pollo'],
                  currentMedications: [
                    {
                      name: 'Antihistamínico',
                      instructions: 'Según indicación veterinaria',
                    },
                  ],
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Mascota creada correctamente',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Pet',
                },
              },
            },
          },
          '400': {
            $ref: '#/components/responses/ValidationError',
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },

      get: {
        tags: ['Pets'],
        summary: 'Listar mascotas',
        description:
          'Obtiene todas las mascotas pertenecientes al usuario autenticado.',
        operationId: 'getPets',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Listado de mascotas',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    $ref: '#/components/schemas/Pet',
                  },
                },
              },
            },
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },

    '/api/v1/pets/{id}': {
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          description: 'Identificador de la mascota',
          schema: {
            type: 'string',
            format: 'uuid',
          },
        },
      ],

      get: {
        tags: ['Pets'],
        summary: 'Obtener una mascota',
        description:
          'Obtiene una mascota del usuario autenticado por su identificador, incluidos sus antecedentes de salud. Una mascota ajena o inexistente responde 404 PET_NOT_FOUND.',
        operationId: 'getPetById',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Mascota encontrada',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Pet',
                },
              },
            },
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/PetNotFound',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },

      put: {
        tags: ['Pets'],
        summary: 'Actualizar una mascota',
        description:
          'Actualiza los datos de una mascota perteneciente al usuario autenticado. Si se envía healthBackground, el bloque reemplaza al anterior y deben incluirse sus tres listas. Los antecedentes se actualizan independientemente del historial médico y no crean registros médicos.',
        operationId: 'updatePet',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/UpdatePetRequest',
              },
              example: {
                name: 'Luna',
                weight: 27.2,
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Mascota actualizada correctamente',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Pet',
                },
              },
            },
          },
          '400': {
            $ref: '#/components/responses/ValidationError',
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/PetNotFound',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },

      delete: {
        tags: ['Pets'],
        summary: 'Eliminar una mascota',
        description:
          'Elimina una mascota perteneciente al usuario autenticado.',
        operationId: 'deletePet',
        security: [{ bearerAuth: [] }],
        responses: {
          '204': {
            description: 'Mascota eliminada correctamente',
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/PetNotFound',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },

    '/api/v1/pets/{id}/photo': {
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          description: 'Identificador de la mascota',
          schema: {
            type: 'string',
            format: 'uuid',
          },
        },
      ],

      put: {
        tags: ['Pets'],
        summary: 'Subir o reemplazar foto',
        description: 'Almacena una foto de la mascota en Cloudinary.',
        operationId: 'uploadPetPhoto',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['photo'],
                properties: {
                  photo: {
                    type: 'string',
                    format: 'binary',
                    description: 'Imagen JPG, PNG o WebP. Máximo 5 MB.',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Foto actualizada correctamente',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Pet',
                },
              },
            },
          },
          '400': {
            $ref: '#/components/responses/ValidationError',
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/PetNotFound',
          },
          '413': {
            $ref: '#/components/responses/PayloadTooLarge',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },

      delete: {
        tags: ['Pets'],
        summary: 'Eliminar foto',
        operationId: 'deletePetPhoto',
        security: [{ bearerAuth: [] }],
        responses: {
          '204': {
            description: 'Foto eliminada correctamente',
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/PetNotFound',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },

    '/api/v1/professionals': {
      get: {
        tags: ['Professionals'],
        summary: 'Listar profesionales y clínicas',
        description:
          'Obtiene los profesionales y clínicas veterinarias registrados por el usuario autenticado.',
        operationId: 'getProfessionals',
        security: [{ bearerAuth: [] }],

        responses: {
          '200': {
            description: 'Listado de profesionales',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    $ref: '#/components/schemas/Professional',
                  },
                },
              },
            },
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },

      post: {
        tags: ['Professionals'],
        summary: 'Registrar profesional o clínica',
        description:
          'Registra un veterinario o clínica en la agenda privada del usuario autenticado.',
        operationId: 'createProfessional',
        security: [{ bearerAuth: [] }],

        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/CreateProfessionalRequest',
              },
              example: {
                name: 'Dra. Laura Pérez',
                type: 'VETERINARIAN',
                phone: '+54 9 11 5555-1234',
                address: 'Calle 10 456',
                email: 'laura@example.com',
                website: null,
                notes: 'Veterinaria de confianza',
              },
            },
          },
        },

        responses: {
          '201': {
            description: 'Profesional registrado correctamente',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Professional',
                },
              },
            },
          },
          '400': {
            $ref: '#/components/responses/ValidationError',
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '413': {
            $ref: '#/components/responses/PayloadTooLarge',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },
    '/api/v1/professionals/{id}': {
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          description: 'Identificador del profesional o clínica',
          schema: {
            type: 'string',
            format: 'uuid',
          },
        },
      ],

      put: {
        tags: ['Professionals'],
        summary: 'Actualizar profesional o clínica',
        description:
          'Actualiza los datos de un profesional perteneciente al usuario autenticado. Los campos omitidos conservan su valor actual.',
        operationId: 'updateProfessional',
        security: [{ bearerAuth: [] }],

        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/UpdateProfessionalRequest',
              },
              example: {
                phone: '+54 9 11 5555-9876',
                address: 'Calle 20 789',
                notes: 'Nuevo domicilio',
              },
            },
          },
        },

        responses: {
          '200': {
            description: 'Profesional actualizado correctamente',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Professional',
                },
              },
            },
          },
          '400': {
            $ref: '#/components/responses/ValidationError',
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/ProfessionalNotFound',
          },
          '413': {
            $ref: '#/components/responses/PayloadTooLarge',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },

      delete: {
        tags: ['Professionals'],
        summary: 'Eliminar profesional o clínica',
        description:
          'Elimina un profesional perteneciente a la agenda privada del usuario autenticado.',
        operationId: 'deleteProfessional',
        security: [{ bearerAuth: [] }],

        responses: {
          '204': {
            description: 'Profesional eliminado correctamente',
          },
          '400': {
            $ref: '#/components/responses/ValidationError',
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/ProfessionalNotFound',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },
    '/api/v1/pets/{petId}/nutrition': {
      parameters: [
        {
          name: 'petId',
          in: 'path',
          required: true,
          description: 'Identificador de la mascota',
          schema: {
            type: 'string',
            format: 'uuid',
          },
        },
      ],

      post: {
        tags: ['Nutrition'],
        summary: 'Crear plan nutricional',
        description:
          'Crea un plan nutricional para una mascota del usuario autenticado.',
        operationId: 'createNutritionPlan',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/CreateNutritionPlanRequest',
              },
              example: {
                dietType: 'BALANCED',
                foodDescription: 'Alimento balanceado para perros adultos',
                portionGrams: 200,
                feedingTimes: ['08:00', '20:00'],
                reminderActive: true,
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Plan nutricional creado correctamente',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/NutritionPlan',
                },
              },
            },
          },
          '400': {
            $ref: '#/components/responses/ValidationError',
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/PetNotFound',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },

      get: {
        tags: ['Nutrition'],
        summary: 'Listar planes nutricionales',
        description:
          'Obtiene los planes nutricionales asociados a una mascota.',
        operationId: 'getNutritionPlans',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Lista de planes nutricionales',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    $ref: '#/components/schemas/NutritionPlan',
                  },
                },
              },
            },
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/PetNotFound',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },

    '/api/v1/pets/{petId}/nutrition/{nutritionId}': {
      parameters: [
        {
          name: 'petId',
          in: 'path',
          required: true,
          description: 'Identificador de la mascota',
          schema: {
            type: 'string',
            format: 'uuid',
          },
        },
        {
          name: 'nutritionId',
          in: 'path',
          required: true,
          description: 'Identificador del plan nutricional',
          schema: {
            type: 'string',
            format: 'uuid',
          },
        },
      ],

      get: {
        tags: ['Nutrition'],
        summary: 'Obtener plan nutricional',
        description: 'Obtiene el detalle de un plan nutricional específico.',
        operationId: 'getNutritionPlanById',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Plan nutricional obtenido correctamente',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/NutritionPlan',
                },
              },
            },
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/NutritionPlanNotFound',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },

      put: {
        tags: ['Nutrition'],
        summary: 'Actualizar plan nutricional',
        description:
          'Actualiza los datos de un plan nutricional perteneciente a la mascota.',
        operationId: 'updateNutritionPlan',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/UpdateNutritionPlanRequest',
              },
              example: {
                portionGrams: 200,
                reminderActive: false,
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Plan nutricional actualizado',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/NutritionPlan',
                },
              },
            },
          },
          '400': {
            $ref: '#/components/responses/ValidationError',
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/NutritionPlanNotFound',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },

      delete: {
        tags: ['Nutrition'],
        summary: 'Eliminar plan nutricional',
        description:
          'Elimina un plan nutricional perteneciente a la mascota del usuario.',
        operationId: 'deleteNutritionPlan',
        security: [{ bearerAuth: [] }],
        responses: {
          '204': {
            description: 'Plan nutricional eliminado correctamente',
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/NutritionPlanNotFound',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },

    '/api/v1/pets/{petId}/health-records': {
      parameters: [
        {
          name: 'petId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
            format: 'uuid',
          },
        },
      ],

      get: {
        tags: ['HealthRecords'],
        summary: 'Listar registros médicos de una mascota',
        operationId: 'listHealthRecords',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'type',
            in: 'query',
            required: false,
            description: 'Filtra por tipo de registro médico',
            schema: {
              $ref: '#/components/schemas/HealthRecordType',
            },
          },
          {
            name: 'from',
            in: 'query',
            required: false,
            description:
              'Fecha mínima de aplicación (inclusive, formato YYYY-MM-DD)',
            schema: {
              type: 'string',
              format: 'date',
              example: '2026-01-01',
            },
          },
          {
            name: 'to',
            in: 'query',
            required: false,
            description:
              'Fecha máxima de aplicación (inclusive, formato YYYY-MM-DD)',
            schema: {
              type: 'string',
              format: 'date',
              example: '2026-12-31',
            },
          },
          {
            name: 'nextDueFrom',
            in: 'query',
            required: false,
            description:
              'Fecha mínima de próximo vencimiento (inclusive, formato YYYY-MM-DD)',
            schema: {
              type: 'string',
              format: 'date',
              example: '2026-01-01',
            },
          },
          {
            name: 'nextDueTo',
            in: 'query',
            required: false,
            description:
              'Fecha máxima de próximo vencimiento (inclusive, formato YYYY-MM-DD)',
            schema: {
              type: 'string',
              format: 'date',
              example: '2026-12-31',
            },
          },
        ],
        responses: {
          '200': {
            description:
              'Listado de registros médicos ordenado por fecha de aplicación descendente',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    $ref: '#/components/schemas/HealthRecord',
                  },
                },
              },
            },
          },
          '400': {
            $ref: '#/components/responses/ValidationError',
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/PetNotFound',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },

      post: {
        tags: ['HealthRecords'],
        summary: 'Crear registro médico',
        description:
          'Crea una vacuna, desparasitación o visita veterinaria. Acepta JSON o multipart/form-data con archivo PDF/JPG/PNG (máx. 10 MB) en el campo attachment, que se almacena en Cloudinary con entrega authenticated.',
        operationId: 'createHealthRecord',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/CreateHealthRecordRequest',
              },
              example: {
                type: 'VACCINE',
                title: 'Vacuna Séxtuple',
                visitReason: null,
                dosage: null,
                appliedDate: '2026-12-21',
                nextDueDate: '2027-12-21',
                notes: 'Aplicada sin reacciones adversas',
                attachmentUrl: null,
              },
            },

            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['type', 'title', 'appliedDate'],
                properties: {
                  type: {
                    $ref: '#/components/schemas/HealthRecordType',
                  },
                  title: {
                    type: 'string',
                  },
                  visitReason: {
                    $ref: '#/components/schemas/VisitReason',
                  },
                  dosage: {
                    type: 'string',
                    nullable: true,
                  },
                  appliedDate: {
                    type: 'string',
                    format: 'date',
                  },
                  nextDueDate: {
                    type: 'string',
                    format: 'date',
                    nullable: true,
                  },
                  notes: {
                    type: 'string',
                    nullable: true,
                  },
                  attachment: {
                    type: 'string',
                    format: 'binary',
                    description:
                      'Documento PDF o imagen JPG/PNG. Máximo 10 MB.',
                  },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Registro médico creado',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/HealthRecord',
                },
              },
            },
          },
          '400': {
            $ref: '#/components/responses/ValidationError',
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/PetNotFound',
          },
          '413': {
            $ref: '#/components/responses/PayloadTooLarge',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },

    '/api/v1/pets/{petId}/health-records/{recordId}': {
      parameters: [
        {
          name: 'petId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
            format: 'uuid',
          },
        },
        {
          name: 'recordId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
            format: 'uuid',
          },
        },
      ],

      get: {
        tags: ['HealthRecords'],
        summary: 'Obtener registro médico',
        operationId: 'getHealthRecordById',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Registro médico encontrado',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/HealthRecord',
                },
              },
            },
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/HealthRecordNotFound',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },

      put: {
        tags: ['HealthRecords'],
        summary: 'Actualizar registro médico',
        description:
          'Actualiza los datos y permite reemplazar o eliminar el adjunto. Para reemplazarlo, enviar un archivo en multipart/form-data campo attachment; para eliminarlo, enviar attachmentUrl: null en JSON.',
        operationId: 'updateHealthRecord',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/UpdateHealthRecordRequest',
              },
              example: {
                title: 'Vacuna Séxtuple (refuerzo)',
                nextDueDate: '2027-06-21',
              },
            },

            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  type: {
                    $ref: '#/components/schemas/HealthRecordType',
                  },
                  title: {
                    type: 'string',
                  },
                  visitReason: {
                    $ref: '#/components/schemas/VisitReason',
                  },
                  dosage: {
                    type: 'string',
                    nullable: true,
                  },
                  appliedDate: {
                    type: 'string',
                    format: 'date',
                  },
                  nextDueDate: {
                    type: 'string',
                    format: 'date',
                    nullable: true,
                  },
                  notes: {
                    type: 'string',
                    nullable: true,
                  },
                  attachment: {
                    type: 'string',
                    format: 'binary',
                    description:
                      'Documento PDF o imagen JPG/PNG. Máximo 10 MB.',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Registro médico actualizado',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/HealthRecord',
                },
              },
            },
          },
          '400': {
            $ref: '#/components/responses/ValidationError',
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/HealthRecordNotFound',
          },
          '413': {
            $ref: '#/components/responses/PayloadTooLarge',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },

      delete: {
        tags: ['HealthRecords'],
        summary: 'Eliminar registro médico',
        operationId: 'deleteHealthRecord',
        security: [{ bearerAuth: [] }],
        responses: {
          '204': {
            description: 'Registro médico eliminado',
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            $ref: '#/components/responses/HealthRecordNotFound',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },

    '/api/v1/pets/{petId}/health-records/{recordId}/attachment': {
      parameters: [
        {
          name: 'petId',
          in: 'path',
          required: true,
          description: 'Identificador de la mascota',
          schema: {
            type: 'string',
            format: 'uuid',
          },
        },
        {
          name: 'recordId',
          in: 'path',
          required: true,
          description: 'Identificador del registro médico',
          schema: {
            type: 'string',
            format: 'uuid',
          },
        },
      ],

      get: {
        tags: ['HealthRecords'],
        summary: 'Obtener acceso al documento médico',
        description:
          'Genera una URL firmada de Cloudinary válida durante cinco minutos para el adjunto del registro médico propio.',
        operationId: 'getHealthRecordAttachment',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'URL temporal generada correctamente',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['url', 'expiresIn'],
                  properties: {
                    url: {
                      type: 'string',
                      format: 'uri',
                    },
                    expiresIn: {
                      type: 'integer',
                      example: 300,
                    },
                  },
                },
              },
            },
          },
          '401': {
            $ref: '#/components/responses/Unauthorized',
          },
          '404': {
            description:
              'Mascota, registro o adjunto no encontrado (`PET_NOT_FOUND`, `HEALTH_RECORD_NOT_FOUND` o `ATTACHMENT_NOT_FOUND`).',
          },
          '429': {
            $ref: '#/components/responses/TooManyRequests',
          },
          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },

    '/api/v1/events': {
      get: {
        tags: ['Events'],
        summary: 'Listar eventos y recordatorios',
        description:
          'Genera dinámicamente eventos próximos a partir de registros médicos, turnos veterinarios y planes nutricionales activos del usuario autenticado. Por defecto devuelve los próximos 7 días.',
        operationId: 'listCareEvents',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'petId',
            in: 'query',
            required: false,
            schema: { type: 'string', format: 'uuid' },
          },
          {
            name: 'category',
            in: 'query',
            required: false,
            schema: { $ref: '#/components/schemas/CareEventCategory' },
          },
          {
            name: 'from',
            in: 'query',
            required: false,
            description:
              'Inicio del rango (ISO 8601 o YYYY-MM-DD). Por defecto: ahora.',
            schema: { type: 'string', example: '2026-12-21' },
          },
          {
            name: 'to',
            in: 'query',
            required: false,
            description:
              'Fin del rango. Por defecto: from + 7 días (máximo 90 días).',
            schema: { type: 'string', example: '2026-12-28' },
          },
          {
            name: 'timezone',
            in: 'query',
            required: false,
            description:
              'Zona horaria IANA para interpretar feedingTimes. Por defecto UTC.',
            schema: {
              type: 'string',
              default: 'UTC',
              example: 'America/Argentina/Buenos_Aires',
            },
          },
        ],
        responses: {
          '200': {
            description: 'Eventos ordenados por fecha ascendente',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/CareEvent' },
                },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '429': { $ref: '#/components/responses/TooManyRequests' },
          '500': { $ref: '#/components/responses/InternalServerError' },
        },
      },
    },

    '/api/v1/events/alerts': {
      get: {
        tags: ['Events'],
        summary: 'Listar alertas de próximos eventos y vencimientos',
        description:
          'Reutiliza la generación centralizada de eventos y devuelve alertas clasificadas como UPCOMING u OVERDUE. Por defecto muestra próximos 7 días y vencidos de los últimos 30 días. Excluye turnos cancelados/completados y no genera alertas vencidas para planes nutricionales recurrentes.',
        operationId: 'listCareAlerts',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'petId',
            in: 'query',
            required: false,
            schema: { type: 'string', format: 'uuid' },
          },
          {
            name: 'category',
            in: 'query',
            required: false,
            schema: { $ref: '#/components/schemas/CareEventCategory' },
          },
          {
            name: 'days',
            in: 'query',
            required: false,
            description:
              'Días hacia adelante para eventos próximos (por defecto 7, máx. 90).',
            schema: { type: 'integer', minimum: 1, maximum: 90, default: 7 },
          },
          {
            name: 'overdueLookbackDays',
            in: 'query',
            required: false,
            description:
              'Días hacia atrás para buscar vencidos (por defecto 30, máx. 90).',
            schema: { type: 'integer', minimum: 1, maximum: 90, default: 30 },
          },
          {
            name: 'timezone',
            in: 'query',
            required: false,
            schema: {
              type: 'string',
              default: 'UTC',
              example: 'America/Argentina/Buenos_Aires',
            },
          },
          {
            name: 'limit',
            in: 'query',
            required: false,
            schema: { type: 'integer', minimum: 1, maximum: 500, default: 100 },
          },
        ],
        responses: {
          '200': {
            description: 'Alertas ordenadas por relevancia y fecha',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/CareAlert' },
                },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '429': { $ref: '#/components/responses/TooManyRequests' },
          '500': { $ref: '#/components/responses/InternalServerError' },
        },
      },
    },
  },

  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description:
          'Ingresar el token JWT recibido al registrarse o iniciar sesión. Los tokens emitidos antes de un restablecimiento exitoso de contraseña son rechazados con 401 INVALID_TOKEN; el frontend debe descartar la sesión y redirigir a Login.',
      },
    },

    schemas: {
      ...appointmentSchemas,
      ...calendarSchemas,
      ...notificationSchemas,
      ...dashboardSchemas,
      HealthResponse: {
        type: 'object',
        properties: {
          status: {
            type: 'string',
            example: 'ok',
          },
          message: {
            type: 'string',
            example: 'Pet Health Tracker API is running',
          },
          environment: {
            type: 'string',
            enum: ['development', 'production', 'test'],
          },
        },
      },

      RegisterRequest: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: {
            type: 'string',
            minLength: 2,
            maxLength: 100,
            example: 'Ana Pérez',
            description: 'Nombre del usuario.',
          },
          email: {
            type: 'string',
            format: 'email',
            maxLength: 254,
            example: 'ana@example.com',
          },
          password: {
            type: 'string',
            minLength: 8,
            maxLength: 50,
            pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).+$',
            example: 'Password123',
            description:
              'Debe incluir al menos una mayúscula, una minúscula y un número.',
          },
        },
      },

      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: {
            type: 'string',
            format: 'email',
            maxLength: 254,
            example: 'ana@example.com',
          },
          password: {
            type: 'string',
            minLength: 1,
            maxLength: 50,
            example: 'Password123',
          },
        },
      },

      PublicUser: {
        type: 'object',
        required: ['id', 'name', 'email'],
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
          },
          name: {
            type: 'string',
            example: 'Ana Pérez',
          },
          email: {
            type: 'string',
            format: 'email',
            example: 'ana@example.com',
          },
        },
      },

      AuthResponse: {
        type: 'object',
        required: ['user', 'token'],
        properties: {
          user: {
            $ref: '#/components/schemas/PublicUser',
          },
          token: {
            type: 'string',
            description: 'Token JWT de autenticación.',
            example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6...',
          },
        },
      },

      ConditionStatus: {
        type: 'string',
        enum: ['ACTIVE', 'CONTROLLED', 'RESOLVED'],
        description:
          'Estado declarado de una condición de salud: activa, controlada o resuelta.',
        example: 'CONTROLLED',
      },

      HealthCondition: {
        type: 'object',
        required: ['name'],
        properties: {
          name: {
            type: 'string',
            minLength: 1,
            maxLength: 100,
            description: 'Nombre de la condición o enfermedad diagnosticada.',
            example: 'Dermatitis',
          },
          diagnosedAt: {
            type: 'string',
            pattern: '^\\d{4}-(0[1-9]|1[0-2])$',
            description: 'Fecha aproximada del diagnóstico en formato YYYY-MM.',
            example: '2026-04',
          },
          status: {
            allOf: [
              {
                $ref: '#/components/schemas/ConditionStatus',
              },
            ],
            default: 'ACTIVE',
            description: 'Si se omite, se guarda como ACTIVE.',
          },
          notes: {
            type: 'string',
            maxLength: 500,
            description: 'Observaciones declaradas por el usuario.',
            example: 'Controlada con seguimiento veterinario',
          },
        },
      },

      CurrentMedication: {
        type: 'object',
        required: ['name'],
        properties: {
          name: {
            type: 'string',
            minLength: 1,
            maxLength: 100,
            description: 'Nombre del medicamento actual.',
            example: 'Antihistamínico',
          },
          instructions: {
            type: 'string',
            maxLength: 500,
            description:
              'Indicaciones u observaciones declaradas por el usuario.',
            example: 'Según indicación veterinaria',
          },
        },
      },

      CreateHealthBackground: {
        type: 'object',
        description:
          'Antecedentes declarados por el usuario. Las listas omitidas se guardan vacías.',
        properties: {
          conditions: {
            type: 'array',
            maxItems: 50,
            items: {
              $ref: '#/components/schemas/HealthCondition',
            },
            default: [],
          },
          allergies: {
            type: 'array',
            maxItems: 50,
            default: [],
            items: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
            },
            example: ['Pollo'],
          },
          currentMedications: {
            type: 'array',
            maxItems: 50,
            items: {
              $ref: '#/components/schemas/CurrentMedication',
            },
            default: [],
          },
        },
      },

      HealthBackground: {
        type: 'object',
        description:
          'Antecedentes de salud declarados por el usuario. No generan registros médicos automáticamente.',
        required: ['conditions', 'allergies', 'currentMedications'],
        properties: {
          conditions: {
            type: 'array',
            maxItems: 50,
            items: {
              $ref: '#/components/schemas/HealthCondition',
            },
          },
          allergies: {
            type: 'array',
            maxItems: 50,
            items: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
            },
          },
          currentMedications: {
            type: 'array',
            maxItems: 50,
            items: {
              $ref: '#/components/schemas/CurrentMedication',
            },
          },
        },
      },

      CreatePetRequest: {
        type: 'object',
        required: ['name', 'species', 'breed', 'ageInMonths', 'weight'],
        properties: {
          name: {
            type: 'string',
            minLength: 1,
            example: 'Luna',
          },
          species: {
            type: 'string',
            enum: ['Perro', 'Gato', 'Otro'],
            example: 'Perro',
          },
          breed: {
            type: 'string',
            minLength: 1,
            example: 'Golden Retriever',
          },
          ageInMonths: {
            type: 'integer',
            minimum: 0,
            example: 36,
            description: 'Edad de la mascota expresada en meses.',
          },
          weight: {
            type: 'number',
            minimum: 0,
            exclusiveMinimum: true,
            example: 25.5,
          },
          photoUrl: {
            type: 'string',
            format: 'uri',
            nullable: true,
            example: 'https://res.cloudinary.com/example/image/upload/luna.jpg',
          },
          healthBackground: {
            allOf: [
              {
                $ref: '#/components/schemas/CreateHealthBackground',
              },
            ],
            description:
              'Opcional. Si se omite, la mascota se crea con antecedentes vacíos.',
          },
        },
      },

      UpdatePetRequest: {
        type: 'object',
        minProperties: 1,
        properties: {
          name: {
            type: 'string',
            minLength: 1,
            example: 'Luna',
          },
          species: {
            type: 'string',
            enum: ['Perro', 'Gato', 'Otro'],
            example: 'Perro',
          },
          breed: {
            type: 'string',
            minLength: 1,
            example: 'Golden Retriever',
          },
          ageInMonths: {
            type: 'integer',
            minimum: 0,
            example: 36,
          },
          weight: {
            type: 'number',
            minimum: 0,
            exclusiveMinimum: true,
          },
          photoUrl: {
            type: 'string',
            format: 'uri',
            nullable: true,
          },
          healthBackground: {
            allOf: [
              {
                $ref: '#/components/schemas/HealthBackground',
              },
            ],
            description:
              'Opcional. Si se omite, los antecedentes no se modifican. Si se envía, reemplaza el bloque completo y deben incluirse las tres listas; usar listas vacías para limpiar su contenido.',
          },
        },
      },

      Pet: {
        type: 'object',
        required: [
          'id',
          'name',
          'species',
          'breed',
          'ageInMonths',
          'weight',
          'healthBackground',
          'userId',
          'createdAt',
          'updatedAt',
        ],
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
          },
          name: {
            type: 'string',
            example: 'Luna',
          },
          species: {
            type: 'string',
            enum: ['Perro', 'Gato', 'Otro'],
            example: 'Perro',
          },
          breed: {
            type: 'string',
            example: 'Golden Retriever',
          },
          ageInMonths: {
            type: 'integer',
            minimum: 0,
            example: 36,
            description: 'Edad de la mascota expresada en meses.',
          },
          weight: {
            type: 'number',
            example: 25.5,
          },
          photoUrl: {
            type: 'string',
            format: 'uri',
            nullable: true,
            example: 'https://res.cloudinary.com/example/image/upload/luna.jpg',
          },
          photoPublicId: {
            type: 'string',
            nullable: true,
            description: 'Identificador del recurso en Cloudinary',
          },
          healthBackground: {
            $ref: '#/components/schemas/HealthBackground',
          },
          userId: {
            type: 'string',
            format: 'uuid',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
          },
        },
      },
      ProfessionalType: {
        type: 'string',
        enum: ['VETERINARIAN', 'CLINIC'],
        description: 'Tipo de profesional veterinario',
        example: 'VETERINARIAN',
      },

      CreateProfessionalRequest: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'type', 'phone', 'address'],
        properties: {
          ...professionalProperties,
        },
      },

      UpdateProfessionalRequest: {
        type: 'object',
        additionalProperties: false,
        minProperties: 1,
        description:
          'Los campos omitidos conservan su valor. Los campos opcionales pueden recibir null para eliminar su contenido.',
        properties: {
          ...professionalProperties,
        },
      },

      Professional: {
        type: 'object',
        required: [
          'id',
          'userId',
          'name',
          'type',
          'phone',
          'address',
          'email',
          'website',
          'notes',
          'createdAt',
          'updatedAt',
        ],
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
          },

          userId: {
            type: 'string',
            format: 'uuid',
            description: 'Identificador del usuario propietario',
          },

          ...professionalProperties,

          createdAt: {
            type: 'string',
            format: 'date-time',
          },

          updatedAt: {
            type: 'string',
            format: 'date-time',
          },
        },
      },

      ValidationIssue: {
        type: 'object',
        properties: {
          field: {
            type: 'string',
            example: 'email',
          },
          message: {
            type: 'string',
            example: 'El correo electrónico no es válido',
          },
        },
      },

      ErrorResponse: {
        type: 'object',
        required: ['error'],
        properties: {
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: {
                type: 'string',
                example: 'VALIDATION_ERROR',
              },
              message: {
                type: 'string',
                example: 'Datos inválidos',
              },
              details: {
                type: 'array',
                items: {
                  $ref: '#/components/schemas/ValidationIssue',
                },
              },
            },
          },
        },
      },

      DietType: {
        type: 'string',
        enum: ['BALANCED', 'SOFT', 'LOW_CARB', 'SUPPLEMENT', 'OTHER'],
      },

      CreateNutritionPlanRequest: {
        type: 'object',
        required: [
          'dietType',
          'foodDescription',
          'feedingTimes',
          'reminderActive',
        ],
        properties: {
          dietType: {
            $ref: '#/components/schemas/DietType',
          },
          foodDescription: {
            type: 'string',
            minLength: 1,
            maxLength: 500,
          },
          portionGrams: {
            type: 'integer',
            minimum: 1,
            nullable: true,
            description: 'Opcional. Si se envía, debe ser mayor a 0 (gramos).',
          },
          feedingTimes: {
            type: 'array',
            minItems: 1,
            items: {
              type: 'string',
              pattern: '^([01]\\d|2[0-3]):[0-5]\\d$',
            },
          },
          reminderActive: {
            type: 'boolean',
          },
        },
      },

      UpdateNutritionPlanRequest: {
        type: 'object',
        minProperties: 1,
        properties: {
          dietType: {
            $ref: '#/components/schemas/DietType',
          },
          foodDescription: {
            type: 'string',
            minLength: 1,
            maxLength: 500,
          },
          portionGrams: {
            type: 'integer',
            minimum: 1,
            nullable: true,
            description: 'Opcional. Si se envía, debe ser mayor a 0 (gramos).',
          },
          feedingTimes: {
            type: 'array',
            minItems: 1,
            items: {
              type: 'string',
              pattern: '^([01]\\d|2[0-3]):[0-5]\\d$',
            },
          },
          reminderActive: {
            type: 'boolean',
          },
        },
      },

      NutritionPlan: {
        type: 'object',
        required: [
          'id',
          'petId',
          'dietType',
          'foodDescription',
          'portionGrams',
          'feedingTimes',
          'reminderActive',
          'createdAt',
          'updatedAt',
        ],
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
          },
          petId: {
            type: 'string',
            format: 'uuid',
          },
          dietType: {
            $ref: '#/components/schemas/DietType',
          },
          foodDescription: {
            type: 'string',
          },
          portionGrams: {
            type: 'integer',
            nullable: true,
          },
          feedingTimes: {
            type: 'array',
            items: {
              type: 'string',
            },
          },
          reminderActive: {
            type: 'boolean',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
          },
        },
      },

      HealthRecordType: {
        type: 'string',
        enum: ['VACCINE', 'DEWORMING', 'VET_VISIT'],
      },

      VisitReason: {
        type: 'string',
        enum: ['GENERAL', 'FOLLOW_UP', 'SURGERY', 'URGENCY'],
      },

      CreateHealthRecordRequest: {
        type: 'object',
        required: ['type', 'title', 'appliedDate'],
        properties: {
          type: {
            $ref: '#/components/schemas/HealthRecordType',
          },
          title: {
            type: 'string',
            minLength: 1,
            maxLength: 150,
          },
          visitReason: {
            allOf: [
              {
                $ref: '#/components/schemas/VisitReason',
              },
            ],
            nullable: true,
            description:
              'Obligatorio si type = VET_VISIT; null/omitido en otros tipos.',
          },
          dosage: {
            type: 'string',
            nullable: true,
          },
          appliedDate: {
            type: 'string',
            format: 'date',
            example: '2026-12-21',
          },
          nextDueDate: {
            type: 'string',
            format: 'date',
            nullable: true,
          },
          notes: {
            type: 'string',
            nullable: true,
          },
          attachmentUrl: {
            type: 'string',
            nullable: true,
            enum: [null],
            description:
              'Omitir o enviar null. No se aceptan URLs desde el cliente; para subir un archivo usar multipart/form-data con el campo attachment.',
          },
        },
      },

      UpdateHealthRecordRequest: {
        type: 'object',
        minProperties: 1,
        properties: {
          type: {
            $ref: '#/components/schemas/HealthRecordType',
          },
          title: {
            type: 'string',
            minLength: 1,
            maxLength: 150,
          },
          visitReason: {
            allOf: [
              {
                $ref: '#/components/schemas/VisitReason',
              },
            ],
            nullable: true,
          },
          dosage: {
            type: 'string',
            nullable: true,
          },
          appliedDate: {
            type: 'string',
            format: 'date',
          },
          nextDueDate: {
            type: 'string',
            format: 'date',
            nullable: true,
          },
          notes: {
            type: 'string',
            nullable: true,
          },
          attachmentUrl: {
            type: 'string',
            nullable: true,
            enum: [null],
            description:
              'Enviar null para eliminar un adjunto existente. Omitir para conservarlo; para reemplazarlo usar multipart/form-data con el campo attachment.',
          },
        },
      },

      HealthRecord: {
        type: 'object',
        required: [
          'id',
          'petId',
          'type',
          'title',
          'visitReason',
          'dosage',
          'appliedDate',
          'nextDueDate',
          'notes',
          'attachmentUrl',
          'createdAt',
          'updatedAt',
        ],
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
          },
          petId: {
            type: 'string',
            format: 'uuid',
          },
          type: {
            $ref: '#/components/schemas/HealthRecordType',
          },
          title: {
            type: 'string',
          },
          visitReason: {
            allOf: [
              {
                $ref: '#/components/schemas/VisitReason',
              },
            ],
            nullable: true,
          },
          dosage: {
            type: 'string',
            nullable: true,
          },
          appliedDate: {
            type: 'string',
            format: 'date',
          },
          nextDueDate: {
            type: 'string',
            format: 'date',
            nullable: true,
          },
          notes: {
            type: 'string',
            nullable: true,
          },
          attachmentUrl: {
            type: 'string',
            nullable: true,
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
          },
        },
      },

      CareEventCategory: {
        type: 'string',
        enum: [
          'VACCINE',
          'DEWORMING',
          'VET_FOLLOW_UP',
          'APPOINTMENT',
          'NUTRITION',
        ],
      },

      CareEventSource: {
        type: 'string',
        enum: ['HEALTH_RECORD', 'APPOINTMENT', 'NUTRITION_PLAN'],
      },

      CareEvent: {
        type: 'object',
        required: [
          'id',
          'category',
          'source',
          'sourceId',
          'petId',
          'petName',
          'title',
          'description',
          'dueDate',
          'allDay',
          'isRecurring',
          'status',
          'metadata',
        ],
        properties: {
          id: { type: 'string', example: 'health-record:hr-1:2026-12-23' },
          category: { $ref: '#/components/schemas/CareEventCategory' },
          source: { $ref: '#/components/schemas/CareEventSource' },
          sourceId: { type: 'string', format: 'uuid' },
          petId: { type: 'string', format: 'uuid' },
          petName: { type: 'string', example: 'Luna' },
          title: { type: 'string', example: 'Trivalente felina' },
          description: { type: 'string', nullable: true },
          dueDate: { type: 'string', format: 'date-time' },
          allDay: { type: 'boolean' },
          isRecurring: { type: 'boolean' },
          status: { type: 'string', nullable: true, example: 'PENDING' },
          metadata: {
            type: 'object',
            additionalProperties: true,
          },
        },
      },

      AlertStatus: {
        type: 'string',
        enum: ['OVERDUE', 'UPCOMING'],
      },

      AlertUrgency: {
        type: 'string',
        enum: ['HIGH', 'MEDIUM', 'LOW'],
      },

      CareAlert: {
        allOf: [
          { $ref: '#/components/schemas/CareEvent' },
          {
            type: 'object',
            required: [
              'alertId',
              'alertStatus',
              'isOverdue',
              'urgency',
              'daysUntilDue',
            ],
            properties: {
              alertId: {
                type: 'string',
                example: 'alert:health-record:hr-1:2026-12-31',
              },
              alertStatus: { $ref: '#/components/schemas/AlertStatus' },
              isOverdue: { type: 'boolean' },
              urgency: { $ref: '#/components/schemas/AlertUrgency' },
              daysUntilDue: {
                type: 'integer',
                description:
                  'Diferencia en días de calendario según la zona horaria indicada. Negativo para fechas anteriores, cero para hoy y positivo para fechas futuras. Un evento de hoy puede estar vencido si su horario ya pasó.',
                example: -2,
              },
            },
          },
        ],
      },
    },

    responses: {
      ...appointmentResponses,
      ...notificationResponses,
      ValidationError: {
        description: 'Los datos enviados no cumplen las validaciones.',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            example: {
              error: {
                code: 'VALIDATION_ERROR',
                message: 'Datos inválidos',
                details: [
                  {
                    field: 'email',
                    message: 'El correo electrónico no es válido',
                  },
                ],
              },
            },
          },
        },
      },

      EmailAlreadyRegistered: {
        description: 'El correo electrónico ya se encuentra registrado.',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            example: {
              error: {
                code: 'EMAIL_ALREADY_REGISTERED',
                message: 'El correo ya está registrado',
              },
            },
          },
        },
      },

      InvalidCredentials: {
        description: 'Las credenciales son incorrectas.',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            example: {
              error: {
                code: 'INVALID_CREDENTIALS',
                message: 'Correo o contraseña incorrectos',
              },
            },
          },
        },
      },

      Unauthorized: {
        description:
          'No se proporcionó un token válido, expiró o fue invalidado tras un restablecimiento de contraseña. Códigos posibles: `AUTH_TOKEN_REQUIRED`, `INVALID_AUTH_FORMAT` o `INVALID_TOKEN`.',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            example: {
              error: {
                code: 'AUTH_TOKEN_REQUIRED',
                message: 'Token de autenticación requerido',
              },
            },
          },
        },
      },

      PetNotFound: {
        description: 'La mascota no existe o no pertenece al usuario.',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            example: {
              error: {
                code: 'PET_NOT_FOUND',
                message: 'Mascota no encontrada',
              },
            },
          },
        },
      },
      ProfessionalNotFound: {
        description:
          'El profesional no existe o no pertenece al usuario autenticado.',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            example: {
              error: {
                code: 'PROFESSIONAL_NOT_FOUND',
                message: 'Profesional no encontrado',
              },
            },
          },
        },
      },

      NutritionPlanNotFound: {
        description:
          'El plan nutricional no existe o no pertenece a la mascota indicada.',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            example: {
              error: {
                code: 'NUTRITION_PLAN_NOT_FOUND',
                message: 'Plan nutricional no encontrado',
              },
            },
          },
        },
      },

      HealthRecordNotFound: {
        description:
          'La mascota o el registro médico no existen o no pertenecen al usuario autenticado (`PET_NOT_FOUND` o `HEALTH_RECORD_NOT_FOUND`).',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            example: {
              error: {
                code: 'HEALTH_RECORD_NOT_FOUND',
                message: 'Registro médico no encontrado',
              },
            },
          },
        },
      },

      AttachmentNotFound: {
        description:
          'La mascota, el registro médico o su archivo adjunto en Cloudinary no existen o no pertenecen al usuario autenticado (`PET_NOT_FOUND`, `HEALTH_RECORD_NOT_FOUND` o `ATTACHMENT_NOT_FOUND`).',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: {
              error: {
                code: 'ATTACHMENT_NOT_FOUND',
                message: 'Archivo adjunto no encontrado',
              },
            },
          },
        },
      },

      PayloadTooLarge: {
        description:
          'La solicitud o el archivo superan el tamaño máximo permitido (JSON 100kb, fotos 5 MB o documentos 10 MB).',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: {
              error: {
                code: 'PAYLOAD_TOO_LARGE',
                message: 'La solicitud excede el tamaño permitido',
              },
            },
          },
        },
      },

      TooManyRequests: {
        description: 'Se excedió el límite de solicitudes permitido.',
        headers: {
          'Retry-After': {
            description: 'Tiempo de espera en segundos.',
            schema: {
              type: 'integer',
            },
          },
        },
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            example: {
              error: {
                code: 'TOO_MANY_REQUESTS',
                message:
                  'Demasiadas solicitudes. Intente nuevamente más tarde.',
              },
            },
          },
        },
      },

      InternalServerError: {
        description: 'Se produjo un error interno del servidor.',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            example: {
              error: {
                code: 'INTERNAL_ERROR',
                message: 'Error interno del servidor',
              },
            },
          },
        },
      },
    },
  },
};
