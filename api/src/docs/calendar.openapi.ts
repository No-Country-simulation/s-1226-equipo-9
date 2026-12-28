export const calendarSchemas = {
  CalendarEvent: {
    allOf: [
      {
        $ref: '#/components/schemas/CareEvent',
      },
      {
        type: 'object',
        required: ['type', 'date'],
        properties: {
          type: {
            type: 'string',
            enum: ['MEDICAL', 'VETERINARY', 'NUTRITION'],
            description: 'Categoría general del evento en el calendario.',
          },
          date: {
            type: 'string',
            format: 'date-time',
            description: 'Fecha y hora del evento en formato UTC.',
            example: '2026-12-28T10:00:00.000Z',
          },
        },
      },
    ],
  },
};

export const calendarPaths = {
  '/api/v1/calendar': {
    get: {
      tags: ['Calendar'],
      summary: 'Consultar calendario de eventos',
      description:
        'Obtiene los eventos médicos, veterinarios y nutricionales de las mascotas del usuario autenticado dentro de un período máximo de 90 días. Los resultados se ordenan cronológicamente.',
      operationId: 'getCalendar',
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'startDate',
          in: 'query',
          required: true,
          description: 'Fecha de inicio del período, inclusive.',
          schema: {
            type: 'string',
            format: 'date',
            example: '2026-12-01',
          },
        },
        {
          name: 'endDate',
          in: 'query',
          required: true,
          description: 'Fecha de fin del período, inclusive.',
          schema: {
            type: 'string',
            format: 'date',
            example: '2026-12-31',
          },
        },
        {
          name: 'petId',
          in: 'query',
          required: false,
          description: 'Filtrar eventos por mascota.',
          schema: {
            type: 'string',
            format: 'uuid',
          },
        },
        {
          name: 'type',
          in: 'query',
          required: false,
          description: 'Filtrar por categoría general del evento.',
          schema: {
            type: 'string',
            enum: ['MEDICAL', 'VETERINARY', 'NUTRITION'],
          },
        },
      ],
      responses: {
        '200': {
          description:
            'Eventos obtenidos correctamente. Si no existen eventos, se devuelve una lista vacía.',
          content: {
            'application/json': {
              schema: {
                type: 'array',
                items: {
                  $ref: '#/components/schemas/CalendarEvent',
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
        '429': {
          $ref: '#/components/responses/TooManyRequests',
        },
        '500': {
          $ref: '#/components/responses/InternalServerError',
        },
      },
    },
  },
};
