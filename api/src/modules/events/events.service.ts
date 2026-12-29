import { prisma } from '../../config/database.js';
import { AppError } from '../../errors/AppError.js';

import {
  MS_PER_DAY,
  getLocalDateKey,
  addCalendarDays,
  localDateTimeToUtc,
} from '../../utils/eventDates.js';

import type { CareEvent, CareEventCategory } from './events.types.js';
import type { EventsQuery } from './events.validator.js';

const DEFAULT_RANGE_DAYS = 7;
const MAX_RANGE_DAYS = 90;

const assertValidTimeZone = (timeZone: string): void => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone }).format(new Date());
  } catch {
    throw new AppError(400, 'VALIDATION_ERROR', 'Zona horaria inválida', [
      {
        field: 'timezone',
        message: `Zona horaria inválida: ${timeZone}`,
      },
    ]);
  }
};

const isDateOnly = (value: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(value);

const resolveRange = (
  query: EventsQuery,
  timeZone: string
): { from: Date; to: Date } => {
  const from = query.from
    ? isDateOnly(query.from)
      ? localDateTimeToUtc(query.from, '00:00', timeZone)
      : new Date(query.from)
    : new Date();

  const to = query.to
    ? isDateOnly(query.to)
      ? new Date(
          localDateTimeToUtc(
            addCalendarDays(query.to, 1),
            '00:00',
            timeZone
          ).getTime() - 1
        )
      : new Date(query.to)
    : new Date(from.getTime() + DEFAULT_RANGE_DAYS * MS_PER_DAY);

  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || to < from) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Rango de fechas inválido');
  }

  const rangeDays =
    query.from && query.to && isDateOnly(query.from) && isDateOnly(query.to)
      ? (Date.parse(query.to) - Date.parse(query.from)) / MS_PER_DAY + 1
      : (to.getTime() - from.getTime()) / MS_PER_DAY;

  if (rangeDays > MAX_RANGE_DAYS) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `El rango máximo permitido es de ${MAX_RANGE_DAYS} días`
    );
  }

  return { from, to };
};

const healthRecordCategory = (
  type: 'VACCINE' | 'DEWORMING' | 'VET_VISIT'
): CareEventCategory => {
  if (type === 'VACCINE') return 'VACCINE';
  if (type === 'DEWORMING') return 'DEWORMING';

  return 'VET_FOLLOW_UP';
};

export const getCareEvents = async (
  userId: string,
  query: EventsQuery = {}
): Promise<CareEvent[]> => {
  const timeZone = query.timezone ?? 'UTC';

  assertValidTimeZone(timeZone);

  const { from, to } = resolveRange(query, timeZone);

  const dayFrom = new Date(`${getLocalDateKey(from, timeZone)}T00:00:00.000Z`);

  const dayTo = new Date(`${getLocalDateKey(to, timeZone)}T23:59:59.999Z`);

  const pets = await prisma.pet.findMany({
    where: {
      userId,
      ...(query.petId ? { id: query.petId } : {}),
    },
    select: {
      id: true,
      name: true,
    },
  });

  if (pets.length === 0) {
    return [];
  }

  const petIds = pets.map((pet) => pet.id);

  const petNameById = new Map(pets.map((pet) => [pet.id, pet.name]));

  const [healthRecords, appointments, nutritionPlans] = await Promise.all([
    prisma.healthRecord.findMany({
      where: {
        petId: { in: petIds },
        nextDueDate: {
          gte: dayFrom,
          lte: dayTo,
        },
      },
      select: {
        id: true,
        petId: true,
        type: true,
        title: true,
        visitReason: true,
        dosage: true,
        nextDueDate: true,
        notes: true,
      },
    }),

    prisma.appointment.findMany({
      where: {
        petId: { in: petIds },
        status: {
          in: ['PENDING', 'RESCHEDULED'],
        },
        scheduledAt: {
          gte: from,
          lte: to,
        },
      },
      select: {
        id: true,
        petId: true,
        title: true,
        scheduledAt: true,
        status: true,
        notes: true,
        professionalId: true,
        professionalSnapshot: true,
        healthRecordId: true,
        professional: {
          select: {
            name: true,
            type: true,
            phone: true,
            address: true,
          },
        },
      },
    }),

    prisma.nutritionPlan.findMany({
      where: {
        petId: { in: petIds },
        reminderActive: true,
      },
      select: {
        id: true,
        petId: true,
        dietType: true,
        foodDescription: true,
        portionGrams: true,
        feedingTimes: true,
        reminderActive: true,
      },
    }),
  ]);

  const eventsById = new Map<string, CareEvent>();

  const addEvent = (event: CareEvent): void => {
    if (!eventsById.has(event.id)) {
      eventsById.set(event.id, event);
    }
  };

  // Medical records

  for (const record of healthRecords) {
    if (!record.nextDueDate) continue;

    if (record.nextDueDate < dayFrom || record.nextDueDate > dayTo) {
      continue;
    }

    const category = healthRecordCategory(record.type);

    if (query.category && query.category !== category) {
      continue;
    }

    const dueIso = record.nextDueDate.toISOString();

    addEvent({
      id: `health-record:${record.id}:${dueIso.slice(0, 10)}`,
      category,
      source: 'HEALTH_RECORD',
      sourceId: record.id,
      petId: record.petId,
      petName: petNameById.get(record.petId) ?? '',
      title: record.title,
      description: record.notes,
      dueDate: dueIso,
      allDay: true,
      isRecurring: false,
      status: null,
      metadata: {
        healthRecordType: record.type,
        visitReason: record.visitReason,
        dosage: record.dosage,
      },
    });
  }

  // Veterinary appointments

  for (const appointment of appointments) {
    if (
      appointment.status !== 'PENDING' &&
      appointment.status !== 'RESCHEDULED'
    ) {
      continue;
    }

    const scheduled = appointment.scheduledAt;

    if (scheduled < from || scheduled > to) {
      continue;
    }

    if (query.category && query.category !== 'APPOINTMENT') {
      continue;
    }

    addEvent({
      id: `appointment:${appointment.id}:${scheduled.toISOString()}`,
      category: 'APPOINTMENT',
      source: 'APPOINTMENT',
      sourceId: appointment.id,
      petId: appointment.petId,
      petName: petNameById.get(appointment.petId) ?? '',
      title: appointment.title,
      description: appointment.notes,
      dueDate: scheduled.toISOString(),
      allDay: false,
      isRecurring: false,
      status: appointment.status,
      metadata: {
        professionalId: appointment.professionalId,
        professional:
          appointment.professional ?? appointment.professionalSnapshot ?? null,
        healthRecordId: appointment.healthRecordId,
      },
    });
  }

  // Recurring nutrition reminders

  for (const plan of nutritionPlans) {
    if (!plan.reminderActive) continue;

    if (query.category && query.category !== 'NUTRITION') {
      continue;
    }

    for (
      let cursor = dayFrom;
      cursor.getTime() <= dayTo.getTime();
      cursor = new Date(cursor.getTime() + MS_PER_DAY)
    ) {
      const dateStr = cursor.toISOString().slice(0, 10);

      for (const time of plan.feedingTimes) {
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
          continue;
        }

        const dueDate = localDateTimeToUtc(dateStr, time, timeZone);

        if (dueDate < from || dueDate > to) {
          continue;
        }

        addEvent({
          id: `nutrition:${plan.id}:${dateStr}:${time}`,
          category: 'NUTRITION',
          source: 'NUTRITION_PLAN',
          sourceId: plan.id,
          petId: plan.petId,
          petName: petNameById.get(plan.petId) ?? '',
          title: `Alimentación: ${plan.foodDescription}`,
          description: `Dieta ${plan.dietType}${
            plan.portionGrams ? ` - ${plan.portionGrams} g` : ''
          }`,
          dueDate: dueDate.toISOString(),
          allDay: false,
          isRecurring: true,
          status: null,
          metadata: {
            dietType: plan.dietType,
            foodDescription: plan.foodDescription,
            portionGrams: plan.portionGrams,
            feedingTime: time,
          },
        });
      }
    }
  }

  return Array.from(eventsById.values()).sort((a, b) => {
    const byDate = a.dueDate.localeCompare(b.dueDate);

    return byDate !== 0 ? byDate : a.id.localeCompare(b.id);
  });
};

export const getUpcomingCareEvents = (
  userId: string,
  options: {
    petId?: string;
    days?: number;
    timeZone?: string;
  } = {}
): Promise<CareEvent[]> => {
  const now = new Date();

  const to = new Date(
    now.getTime() + (options.days ?? DEFAULT_RANGE_DAYS) * MS_PER_DAY
  );

  return getCareEvents(userId, {
    petId: options.petId,
    from: now.toISOString(),
    to: to.toISOString(),
    timezone: options.timeZone,
  });
};
