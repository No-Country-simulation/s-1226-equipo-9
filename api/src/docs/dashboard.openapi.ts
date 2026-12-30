const ref = (name: string) => ({
  $ref: '#/components/schemas/' + name,
});

const responseRef = (name: string) => ({
  $ref: '#/components/responses/' + name,
});

export const dashboardSchemas = {
  DashboardProfessionalSummary: {
    type: 'object',
    required: ['name', 'type', 'phone', 'address'],
    properties: {
      name: { type: 'string', example: 'Clínica Huellitas' },
      type: { type: 'string', example: 'CLINIC' },
      phone: { type: 'string', example: '+54 11 5555-1234' },
      address: { type: 'string', example: 'Av. Siempre Viva 123, CABA' },
    },
  },

  DashboardReminder: {
    type: 'object',
    required: [
      'id',
      'alertId',
      'eventId',
      'sourceId',
      'petId',
      'petName',
      'type',
      'category',
      'source',
      'title',
      'description',
      'dueDate',
      'allDay',
      'isRecurring',
      'status',
      'alertStatus',
      'isOverdue',
      'urgency',
      'daysUntilDue',
      'professionalId',
      'professional',
      'metadata',
      'actions',
    ],
    properties: {
      id: { type: 'string', example: 'appointment:ap-1:2026-12-30T15:00:00.000Z' },
      alertId: {
        type: 'string',
        example: 'alert:appointment:ap-1:2026-12-30T15:00:00.000Z',
      },
      eventId: { type: 'string' },
      sourceId: { type: 'string', format: 'uuid' },
      petId: { type: 'string', format: 'uuid' },
      petName: { type: 'string', example: 'Luna' },
      type: ref('CareEventCategory'),
      category: ref('CareEventCategory'),
      source: ref('CareEventSource'),
      title: { type: 'string', example: 'Control anual' },
      description: { type: 'string', nullable: true },
      dueDate: { type: 'string', format: 'date-time' },
      allDay: { type: 'boolean' },
      isRecurring: { type: 'boolean' },
      status: { type: 'string', nullable: true, example: 'PENDING' },
      alertStatus: ref('AlertStatus'),
      isOverdue: { type: 'boolean' },
      urgency: ref('AlertUrgency'),
      daysUntilDue: { type: 'integer', example: 1 },
      professionalId: { type: 'string', format: 'uuid', nullable: true },
      professional: {
        allOf: [ref('DashboardProfessionalSummary')],
        nullable: true,
      },
      metadata: { type: 'object', additionalProperties: true },
      actions: {
        type: 'array',
        items: {
          type: 'string',
          enum: ['VIEW', 'COMPLETE', 'RESCHEDULE', 'CANCEL'],
        },
        example: ['VIEW', 'COMPLETE', 'RESCHEDULE'],
      },
    },
  },

  DashboardSummary: {
    type: 'object',
    required: ['totalPets', 'upcomingReminders'],
    properties: {
      totalPets: { type: 'integer', minimum: 0, example: 2 },
      upcomingReminders: {
        type: 'array',
        items: ref('DashboardReminder'),
      },
    },
  },
};

export const dashboardPaths = {
  '/api/v1/dashboard/summary': {
    get: {
      tags: ['Dashboard'],
      summary: 'Obtener resumen del Dashboard',
      description:
        'Devuelve la cantidad de mascotas del usuario autenticado y los recordatorios próximos/vencidos generados a partir de registros médicos, turnos veterinarios y planes nutricionales activos. Reutiliza los servicios de eventos y alertas.',
      operationId: 'getDashboardSummary',
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'timezone',
          in: 'query',
          required: false,
          description:
            'Zona horaria IANA para interpretar fechas y horarios de alimentación.',
          schema: {
            type: 'string',
            default: 'UTC',
            example: 'America/Argentina/Buenos_Aires',
          },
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
          name: 'limit',
          in: 'query',
          required: false,
          description:
            'Máximo de recordatorios devueltos (por defecto 100, máx. 500).',
          schema: { type: 'integer', minimum: 1, maximum: 500, default: 100 },
        },
      ],
      responses: {
        '200': {
          description: 'Resumen del Dashboard',
          content: {
            'application/json': {
              schema: ref('DashboardSummary'),
              example: {
                totalPets: 1,
                upcomingReminders: [
                  {
                    id: 'appointment:21a73879-6511-4bee-9dad-f5f3f3db2386:2026-12-30T15:00:00.000Z',
                    alertId:
                      'alert:appointment:21a73879-6511-4bee-9dad-f5f3f3db2386:2026-12-30T15:00:00.000Z',
                    eventId:
                      'appointment:21a73879-6511-4bee-9dad-f5f3f3db2386:2026-12-30T15:00:00.000Z',
                    sourceId: '21a73879-6511-4bee-9dad-f5f3f3db2386',
                    petId: '44eb05cd-57f7-42d0-834a-01ef4c791958',
                    petName: 'Luna',
                    type: 'APPOINTMENT',
                    category: 'APPOINTMENT',
                    source: 'APPOINTMENT',
                    title: 'Turno próximo',
                    description: 'PENDING dentro de 7 días',
                    dueDate: '2026-12-30T15:00:00.000Z',
                    allDay: false,
                    isRecurring: false,
                    status: 'PENDING',
                    alertStatus: 'UPCOMING',
                    isOverdue: false,
                    urgency: 'LOW',
                    daysUntilDue: 1,
                    professionalId: null,
                    professional: null,
                    metadata: {
                      professionalId: null,
                      professional: null,
                      healthRecordId: null,
                    },
                    actions: ['VIEW', 'COMPLETE', 'RESCHEDULE'],
                  },
                ],
              },
            },
          },
        },
        '400': responseRef('ValidationError'),
        '401': responseRef('Unauthorized'),
        '429': responseRef('TooManyRequests'),
        '500': responseRef('InternalServerError'),
      },
    },
  },
};