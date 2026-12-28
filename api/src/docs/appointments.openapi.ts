const ref = (name: string) => ({
  $ref: '#/components/schemas/' + name,
});

const responseRef = (name: string) => ({
  $ref: '#/components/responses/' + name,
});

const uuid = {
  type: 'string',
  format: 'uuid',
};

const nullableUuid = {
  ...uuid,
  nullable: true,
};

const dateTime = {
  type: 'string',
  format: 'date-time',
};

const notes = {
  type: 'string',
  maxLength: 1000,
  nullable: true,
};

const title = {
  type: 'string',
  minLength: 1,
  maxLength: 150,
};

const futureDateTime = {
  ...dateTime,
  description: 'Fecha futura ISO 8601 con zona horaria explícita.',
  example: '2027-03-15T14:30:00-03:00',
};

const requestFields = {
  petId: uuid,
  professionalId: nullableUuid,
  title,
  scheduledAt: futureDateTime,
  notes,
};

const success = (description: string) => ({
  description,
  content: {
    'application/json': {
      schema: ref('Appointment'),
    },
  },
});

const requestBody = (name: string) => ({
  required: true,
  content: {
    'application/json': {
      schema: ref(name),
    },
  },
});

const errors = {
  '400': responseRef('ValidationError'),
  '401': responseRef('Unauthorized'),
  '404': responseRef('AppointmentResourceNotFound'),
  '429': responseRef('TooManyRequests'),
  '500': responseRef('InternalServerError'),
};

const mutationErrors = {
  ...errors,
  '409': responseRef('AppointmentConflict'),
  '413': responseRef('PayloadTooLarge'),
};

const common = {
  tags: ['Appointments'],
  security: [{ bearerAuth: [] }],
};

const idParameter = {
  name: 'id',
  in: 'path',
  required: true,
  schema: uuid,
};

const filterDate = {
  type: 'string',
  description: 'Fecha UTC YYYY-MM-DD o fecha ISO 8601 con zona horaria.',
  example: '2027-03-01',
};

export const appointmentPaths = {
  '/api/v1/appointments': {
    get: {
      ...common,

      summary: 'Listar turnos veterinarios',

      operationId: 'listAppointments',

      description:
        'Obtiene los turnos pertenecientes a las mascotas del usuario autenticado.',

      parameters: [
        {
          name: 'petId',
          in: 'query',
          schema: uuid,
        },
        {
          name: 'status',
          in: 'query',
          schema: ref('AppointmentStatus'),
        },
        {
          name: 'from',
          in: 'query',
          schema: filterDate,
          description: 'Inicio inclusivo del rango.',
        },
        {
          name: 'to',
          in: 'query',
          schema: filterDate,
          description: 'Fin inclusivo del rango.',
        },
      ],

      responses: {
        '200': {
          description: 'Listado de turnos veterinarios',
          content: {
            'application/json': {
              schema: {
                type: 'array',
                items: ref('Appointment'),
              },
            },
          },
        },

        ...errors,
      },
    },

    post: {
      ...common,

      summary: 'Crear turno veterinario',

      operationId: 'createAppointment',

      description:
        'Crea un turno futuro en estado PENDING para una mascota propia.',

      requestBody: requestBody('CreateAppointmentRequest'),

      responses: {
        '201': success('Turno creado correctamente'),
        ...mutationErrors,
      },
    },
  },

  '/api/v1/appointments/{id}': {
    parameters: [idParameter],

    get: {
      ...common,

      summary: 'Consultar turno veterinario',

      operationId: 'getAppointment',

      responses: {
        '200': success('Detalle del turno'),
        ...errors,
      },
    },

    put: {
      ...common,

      summary: 'Actualizar o reprogramar turno',

      operationId: 'updateAppointment',

      description:
        'Permite actualizar turnos activos. Un cambio de fecha establece el estado RESCHEDULED. Enviar professionalId como null elimina la asignación.',

      requestBody: requestBody('UpdateAppointmentRequest'),

      responses: {
        '200': success('Turno actualizado'),
        ...mutationErrors,
      },
    },
  },

  '/api/v1/appointments/{id}/status': {
    parameters: [idParameter],

    post: {
      ...common,

      summary: 'Actualizar estado del turno',

      operationId: 'updateAppointmentStatus',

      description:
        'Permite completar, cancelar o reprogramar turnos activos. La creación de un registro VET_VISIT requiere confirmación explícita.',

      requestBody: requestBody('UpdateAppointmentStatusRequest'),

      responses: {
        '200': success('Estado actualizado correctamente'),
        ...mutationErrors,
      },
    },
  },
};

const professionalSummary = {
  type: 'object',

  nullable: true,

  required: ['name', 'type', 'phone', 'address'],

  properties: {
    name: {
      type: 'string',
    },

    type: ref('ProfessionalType'),

    phone: {
      type: 'string',
    },

    address: {
      type: 'string',
    },
  },
};

export const appointmentSchemas = {
  AppointmentStatus: {
    type: 'string',

    enum: ['PENDING', 'COMPLETED', 'CANCELLED', 'RESCHEDULED'],

    example: 'PENDING',
  },

  CreateAppointmentRequest: {
    type: 'object',

    additionalProperties: false,

    required: ['petId', 'title', 'scheduledAt'],

    properties: requestFields,

    example: {
      petId: '22222222-2222-4222-8222-222222222222',
      professionalId: '33333333-3333-4333-8333-333333333333',
      title: 'Control anual',
      scheduledAt: '2027-03-15T14:30:00-03:00',
      notes: 'Llevar cartilla de vacunas',
    },
  },

  UpdateAppointmentRequest: {
    type: 'object',

    additionalProperties: false,

    minProperties: 1,

    properties: requestFields,
  },

  UpdateAppointmentStatusRequest: {
    type: 'object',

    additionalProperties: false,

    required: ['status'],

    properties: {
      status: ref('AppointmentStatus'),

      scheduledAt: futureDateTime,

      createHealthRecord: {
        type: 'boolean',
        default: false,
      },

      healthRecord: {
        type: 'object',

        additionalProperties: false,

        description:
          'Datos opcionales del registro médico. Requiere createHealthRecord: true y status COMPLETED.',

        properties: {
          title,

          visitReason: {
            type: 'string',

            enum: ['GENERAL', 'FOLLOW_UP', 'SURGERY', 'URGENCY'],
          },

          appliedDate: {
            type: 'string',
            format: 'date',
          },

          notes,
        },
      },
    },

    example: {
      status: 'COMPLETED',

      createHealthRecord: true,

      healthRecord: {
        visitReason: 'GENERAL',
        notes: 'Control veterinario realizado',
      },
    },
  },

  Appointment: {
    type: 'object',

    required: [
      'id',
      'petId',
      'pet',
      'professionalId',
      'professional',
      'professionalSnapshot',
      'title',
      'scheduledAt',
      'status',
      'notes',
      'healthRecordId',
      'healthRecord',
      'createdAt',
      'updatedAt',
    ],

    properties: {
      id: uuid,

      ...requestFields,

      scheduledAt: {
        ...dateTime,
        description: 'Fecha y hora normalizada a UTC.',
      },

      status: ref('AppointmentStatus'),

      pet: {
        type: 'object',
        properties: {
          id: uuid,
          name: {
            type: 'string',
          },
        },
      },

      professional: professionalSummary,

      professionalSnapshot: {
        ...professionalSummary,
        description:
          'Información histórica del profesional cuando se elimina el contacto asociado.',
      },

      healthRecordId: nullableUuid,

      healthRecord: {
        type: 'object',
        nullable: true,
        allOf: [ref('HealthRecord')],
      },

      createdAt: dateTime,

      updatedAt: dateTime,
    },
  },
};

export const appointmentResponses = {
  AppointmentResourceNotFound: {
    description:
      'Turno, mascota o profesional inexistente o ajeno al usuario autenticado.',

    content: {
      'application/json': {
        schema: ref('ErrorResponse'),
      },
    },
  },

  AppointmentConflict: {
    description:
      'Transición de estado no permitida o modificación concurrente del turno.',

    content: {
      'application/json': {
        schema: ref('ErrorResponse'),
      },
    },
  },
};
