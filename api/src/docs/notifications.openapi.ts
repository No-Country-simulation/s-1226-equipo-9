const timezoneParameter = {
  name: 'timezone',
  in: 'query',
  required: false,
  schema: {
    type: 'string',
    default: 'UTC',
    example: 'America/Argentina/Buenos_Aires',
  },
};

const commonResponses = {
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
};

export const notificationSchemas = {
  NotificationType: {
    type: 'string',
    enum: ['VACCINE', 'DEWORMING', 'VET_FOLLOW_UP', 'APPOINTMENT', 'NUTRITION'],
  },

  Notification: {
    type: 'object',
    required: [
      'id',
      'petId',
      'type',
      'alertStatus',
      'title',
      'message',
      'relatedResourceId',
      'dueAt',
      'allDay',
      'readAt',
      'createdAt',
      'pet',
    ],
    properties: {
      id: {
        type: 'string',
        format: 'uuid',
      },
      petId: {
        type: 'string',
        format: 'uuid',
        nullable: true,
      },
      type: {
        $ref: '#/components/schemas/NotificationType',
      },
      alertStatus: {
        type: 'string',
        enum: ['UPCOMING', 'OVERDUE'],
      },
      title: {
        type: 'string',
        example: 'Recordatorio de vacunación',
      },
      message: {
        type: 'string',
        example: 'Luna: Vacuna anual. Tenés un próximo evento de cuidado.',
      },
      relatedResourceId: {
        type: 'string',
        format: 'uuid',
        nullable: true,
      },
      dueAt: {
        type: 'string',
        format: 'date-time',
      },
      allDay: {
        type: 'boolean',
        description:
          'Si es true, interpretar la fecha como un día de calendario.',
      },
      readAt: {
        type: 'string',
        format: 'date-time',
        nullable: true,
      },
      createdAt: {
        type: 'string',
        format: 'date-time',
      },
      pet: {
        type: 'object',
        nullable: true,
        properties: {
          name: {
            type: 'string',
            example: 'Luna',
          },
        },
      },
    },
  },

  NotificationList: {
    type: 'object',
    properties: {
      data: {
        type: 'array',
        items: {
          $ref: '#/components/schemas/Notification',
        },
      },
      pagination: {
        type: 'object',
        properties: {
          page: {
            type: 'integer',
          },
          limit: {
            type: 'integer',
          },
          total: {
            type: 'integer',
          },
          totalPages: {
            type: 'integer',
          },
        },
      },
    },
  },
};

export const notificationResponses = {
  NotificationNotFound: {
    description:
      'La notificación no existe o no pertenece al usuario autenticado.',
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/ErrorResponse',
        },
        example: {
          error: {
            code: 'NOTIFICATION_NOT_FOUND',
            message: 'Notificación no encontrada',
          },
        },
      },
    },
  },
};

export const notificationPaths = {
  '/api/v1/notifications': {
    get: {
      tags: ['Notifications'],
      summary: 'Listar notificaciones vigentes',
      operationId: 'getNotifications',
      security: [{ bearerAuth: [] }],
      parameters: [
        timezoneParameter,
        {
          name: 'petId',
          in: 'query',
          schema: {
            type: 'string',
            format: 'uuid',
          },
        },
        {
          name: 'type',
          in: 'query',
          schema: {
            $ref: '#/components/schemas/NotificationType',
          },
        },
        {
          name: 'alertStatus',
          in: 'query',
          schema: {
            type: 'string',
            enum: ['UPCOMING', 'OVERDUE'],
          },
        },
        {
          name: 'read',
          in: 'query',
          schema: {
            type: 'string',
            enum: ['true', 'false'],
          },
        },
        {
          name: 'page',
          in: 'query',
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 10000,
            default: 1,
          },
        },
        {
          name: 'limit',
          in: 'query',
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 20,
          },
        },
      ],
      responses: {
        '200': {
          description: 'Notificaciones obtenidas correctamente.',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/NotificationList',
              },
            },
          },
        },
        ...commonResponses,
      },
    },
  },

  '/api/v1/notifications/unread-count': {
    get: {
      tags: ['Notifications'],
      summary: 'Obtener cantidad de notificaciones no leídas',
      operationId: 'getUnreadCount',
      security: [{ bearerAuth: [] }],
      parameters: [timezoneParameter],
      responses: {
        '200': {
          description: 'Cantidad de notificaciones no leídas.',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  unreadCount: {
                    type: 'integer',
                    minimum: 0,
                    example: 3,
                  },
                },
              },
            },
          },
        },
        ...commonResponses,
      },
    },
  },

  '/api/v1/notifications/{id}/read': {
    put: {
      tags: ['Notifications'],
      summary: 'Marcar una notificación como leída',
      operationId: 'markNotificationAsRead',
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
            format: 'uuid',
          },
        },
      ],
      responses: {
        '200': {
          description: 'Notificación marcada como leída.',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Notification',
              },
            },
          },
        },
        '404': {
          $ref: '#/components/responses/NotificationNotFound',
        },
        ...commonResponses,
      },
    },
  },

  '/api/v1/notifications/read-all': {
    put: {
      tags: ['Notifications'],
      summary: 'Marcar todas las notificaciones vigentes como leídas',
      operationId: 'markAllNotificationsAsRead',
      security: [{ bearerAuth: [] }],
      parameters: [timezoneParameter],
      responses: {
        '200': {
          description: 'Notificaciones actualizadas correctamente.',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  updatedCount: {
                    type: 'integer',
                    minimum: 0,
                    example: 3,
                  },
                },
              },
            },
          },
        },
        ...commonResponses,
      },
    },
  },
};
