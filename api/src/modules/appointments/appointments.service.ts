import { prisma } from '../../config/database.js';
import { AppError } from '../../errors/AppError.js';
import { ensureUserOwnedResource } from '../../services/ownership.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { toHealthRecordDTO } from '../health-records/health-records.types.js';
import { parseDateBound } from './appointments.validation.js';
import {
  appointmentInclude,
  professionalSummarySelect,
  type AppointmentWithRelations,
  type CreateAppointmentInput,
  type ListAppointmentsQuery,
  type UpdateAppointmentInput,
  type UpdateAppointmentStatusInput,
} from './appointments.types.js';

const activeStatuses = ['PENDING', 'RESCHEDULED'] as const;

const isActive = (status: string): boolean =>
  activeStatuses.some((value) => value === status);

const invalidTransition = () =>
  new AppError(
    409,
    'INVALID_APPOINTMENT_STATUS',
    'La transición de estado del turno no está permitida'
  );

const toAppointmentDTO = (appointment: AppointmentWithRelations) => ({
  ...appointment,

  professionalSnapshot: appointment.professionalId
    ? null
    : appointment.professionalSnapshot,

  scheduledAt: appointment.scheduledAt.toISOString(),

  createdAt: appointment.createdAt.toISOString(),

  updatedAt: appointment.updatedAt.toISOString(),

  healthRecord: appointment.healthRecord
    ? toHealthRecordDTO(appointment.healthRecord)
    : null,
});

const transaction = async <T>(
  operation: (tx: Prisma.TransactionClient) => Promise<T>
): Promise<T> => {
  try {
    return await prisma.$transaction(operation, {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2034'
    ) {
      throw new AppError(
        409,
        'APPOINTMENT_CONFLICT',
        'El turno cambió durante la operación. Intente nuevamente.'
      );
    }

    throw error;
  }
};

const ensurePet = (
  db: Prisma.TransactionClient,
  petId: string,
  userId: string
) =>
  ensureUserOwnedResource(
    () =>
      db.pet.findFirst({
        where: {
          id: petId,
          userId,
        },
        select: {
          id: true,
        },
      }),
    'PET_NOT_FOUND'
  );

const getProfessionalSnapshot = (
  db: Prisma.TransactionClient,
  professionalId: string,
  userId: string
) =>
  ensureUserOwnedResource(
    () =>
      db.professional.findFirst({
        where: {
          id: professionalId,
          userId,
        },
        select: professionalSummarySelect,
      }),
    'PROFESSIONAL_NOT_FOUND'
  );

const getOwnedAppointment = (
  db: Prisma.TransactionClient,
  id: string,
  userId: string
) =>
  ensureUserOwnedResource(
    () =>
      db.appointment.findFirst({
        where: {
          id,
          pet: {
            userId,
          },
        },
        include: appointmentInclude,
      }),
    'APPOINTMENT_NOT_FOUND'
  );

const requireFutureDate = (value: string): Date => {
  const date = new Date(value);

  if (!Number.isFinite(date.getTime()) || date.getTime() <= Date.now()) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'La fecha del turno debe ser futura'
    );
  }

  return date;
};

export const createAppointment = async (
  userId: string,
  input: CreateAppointmentInput
) =>
  transaction(async (tx) => {
    await ensurePet(tx, input.petId, userId);

    const snapshot = input.professionalId
      ? await getProfessionalSnapshot(tx, input.professionalId, userId)
      : Prisma.DbNull;

    const appointment = await tx.appointment.create({
      data: {
        petId: input.petId,

        professionalId: input.professionalId ?? null,

        professionalSnapshot: snapshot,

        title: input.title,

        scheduledAt: requireFutureDate(input.scheduledAt),

        notes: input.notes ?? null,

        status: 'PENDING',
      },
      include: appointmentInclude,
    });

    return toAppointmentDTO(appointment);
  });

export const listAppointments = async (
  userId: string,
  query: ListAppointmentsQuery
) => {
  if (query.petId) {
    await ensurePet(prisma, query.petId, userId);
  }

  const appointments = await prisma.appointment.findMany({
    where: {
      pet: {
        userId,
      },

      ...(query.petId ? { petId: query.petId } : {}),

      ...(query.status ? { status: query.status } : {}),

      ...(query.from || query.to
        ? {
            scheduledAt: {
              ...(query.from ? { gte: parseDateBound(query.from) } : {}),

              ...(query.to ? { lte: parseDateBound(query.to, true) } : {}),
            },
          }
        : {}),
    },

    include: appointmentInclude,

    orderBy: [{ scheduledAt: 'asc' }, { id: 'asc' }],
  });

  return appointments.map(toAppointmentDTO);
};

export const getAppointment = async (id: string, userId: string) => {
  const appointment = await getOwnedAppointment(prisma, id, userId);

  return toAppointmentDTO(appointment);
};

export const updateAppointment = async (
  id: string,
  userId: string,
  input: UpdateAppointmentInput
) =>
  transaction(async (tx) => {
    const existing = await getOwnedAppointment(tx, id, userId);

    if (!isActive(existing.status)) {
      throw invalidTransition();
    }

    if (input.petId !== undefined) {
      await ensurePet(tx, input.petId, userId);
    }

    const snapshot =
      input.professionalId !== undefined
        ? input.professionalId
          ? await getProfessionalSnapshot(tx, input.professionalId, userId)
          : Prisma.DbNull
        : undefined;

    const scheduledAt =
      input.scheduledAt === undefined
        ? undefined
        : requireFutureDate(input.scheduledAt);

    const appointment = await tx.appointment.update({
      where: {
        id,
        pet: {
          userId,
        },
      },

      data: {
        ...input,

        scheduledAt,

        professionalSnapshot: snapshot,

        ...(scheduledAt &&
        scheduledAt.getTime() !== existing.scheduledAt.getTime()
          ? { status: 'RESCHEDULED' }
          : {}),
      },

      include: appointmentInclude,
    });

    return toAppointmentDTO(appointment);
  });

export const updateAppointmentStatus = async (
  id: string,
  userId: string,
  input: UpdateAppointmentStatusInput
) =>
  transaction(async (tx) => {
    const existing = await getOwnedAppointment(tx, id, userId);

    if (
      existing.status === input.status &&
      (input.status === 'CANCELLED' || input.status === 'COMPLETED')
    ) {
      if (input.createHealthRecord && !existing.healthRecordId) {
        throw invalidTransition();
      }

      return toAppointmentDTO(existing);
    }

    if (!isActive(existing.status)) {
      throw invalidTransition();
    }

    if (input.status === 'PENDING') {
      if (existing.status !== 'PENDING') {
        throw invalidTransition();
      }

      return toAppointmentDTO(existing);
    }

    const scheduledAt =
      input.status === 'RESCHEDULED'
        ? requireFutureDate(input.scheduledAt ?? '')
        : undefined;

    const updated = await tx.appointment.update({
      where: {
        id,
        pet: {
          userId,
        },
      },

      data: {
        status: input.status,
        scheduledAt,
      },

      include: appointmentInclude,
    });

    if (
      input.status !== 'COMPLETED' ||
      !input.createHealthRecord ||
      existing.healthRecordId
    ) {
      return toAppointmentDTO(updated);
    }

    const record = await tx.healthRecord.create({
      data: {
        petId: existing.petId,

        type: 'VET_VISIT',

        title: input.healthRecord?.title ?? existing.title,

        visitReason: input.healthRecord?.visitReason ?? 'GENERAL',

        appliedDate: new Date(
          (input.healthRecord?.appliedDate ??
            existing.scheduledAt.toISOString().slice(0, 10)) + 'T00:00:00.000Z'
        ),

        notes:
          input.healthRecord?.notes === undefined
            ? existing.notes
            : input.healthRecord.notes,
      },

      select: {
        id: true,
      },
    });

    const completed = await tx.appointment.update({
      where: {
        id,
        pet: {
          userId,
        },
      },

      data: {
        healthRecordId: record.id,
      },

      include: appointmentInclude,
    });

    return toAppointmentDTO(completed);
  });

export const listUpcomingAppointments = async (
  userId: string,
  from: Date,
  to: Date
) => {
  const appointments = await prisma.appointment.findMany({
    where: {
      pet: {
        userId,
      },

      status: {
        in: [...activeStatuses],
      },

      scheduledAt: {
        gte: from,
        lte: to,
      },
    },

    include: appointmentInclude,

    orderBy: [{ scheduledAt: 'asc' }, { id: 'asc' }],
  });

  return appointments.map(toAppointmentDTO);
};
