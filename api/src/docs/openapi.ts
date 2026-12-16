
export const openApiSpec = {
  openapi: '3.0.3',

  info: {
    title: 'Pet Health Tracker API',
    version: '1.0.0',
    description: `
API REST de Pet Health Tracker.

Permite gestionar la salud, nutrición y seguimiento de mascotas.

Base de API: /api/v1

Los endpoints protegidos utilizan autenticación JWT Bearer.

La documentación incluye únicamente los endpoints
implementados actualmente en el Backend.
    `,
  },

  // Utiliza el mismo dominio desde el que se sirve Swagger.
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
      description: 'Registro e inicio de sesión',
    },
  ],

  paths: {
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

          '500': {
            $ref: '#/components/responses/InternalServerError',
          },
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
          'Ingresar el token JWT recibido al registrarse o iniciar sesión.',
      },
    },

    schemas: {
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
            example: '550e8400-e29b-41d4-a716-446655440000',
          },
          name: {
            type: 'string',
            example: 'Ana Pérez',
          },
          email: {
            type: 'string',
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
    },

    responses: {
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
