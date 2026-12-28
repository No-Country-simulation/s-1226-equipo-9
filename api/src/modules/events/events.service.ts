import { prisma } from '../../config/database.js';
import { AppError } from '../../errors/AppError.js';
import type { CareEvent, CareEventCategory } from './events.types.js';
import type { EventsQuery } from './events.validator.js';

const MS_PER_DAY = 86_400_000;
const DEFAULT_RANGE_DAYS = 7;
const MAX_RANGE_DAYS = 90;

const startOfUTCDay = (date: Date): Date =>
  new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      0,
      0,
      0,
      0
    )
  );

const endOfUTCDay = (date: Date): Date =>
  new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      23,
      59,
      59,
      999
    )
  );

const assertValidTimeZone = (timeZone: string): void => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone }).format(new Date());
  } catch {
    throw new AppError(400, 'VALIDATION_ERROR', 'Zona horaria inválida', [
      { field: 'timezone', message: `Zona horaria inválida: ${timeZone}` },
    ]);
  }
};

const getTimeZoneOffsetMinutes = (date: Date, timeZone: string): number => {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const parts = dtf.formatToParts(date).reduce<Record<string, string>>((acc, part) => {
    if (part.type !== 'literal') acc[part.type] = part.value;
    return acc;
  }, {});

  const asUTC = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second)
  );

  return (asUTC - date.getTime()) / 60_000;
};

const localDateTimeToUtc = (
  dateStr: string,
  timeStr: string,
  timeZone: string
): Date => {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = timeStr.split(':').map(Number);
  const wallAsUtc = Date.UTC(year, month - 1, day, hour, minute, 0, 0);

  let utcMillis = wallAsUtc;
  for (let i = 0; i < 2; i += 1) {
    const offset = getTimeZoneOffsetMinutes(new Date(utcMillis), timeZone);
    utcMillis = wallAsUtc - offset * 60_000;
  }

  return new Date(utcMillis);
};

const resolveRange = (query: EventsQuery): { from: Date; to: Date } => {
  const now = new Date();
  const from = query.from ? new Date(query.from) : now;
  const to = query.to
    ? new Date(query.to)
    : new Date(from.getTime() + DEFAULT_RANGE_DAYS * MS_PER_DAY);

  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Rango de fechas inválido');
  }

  if (to.getTime() < from.getTime()) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'La fecha "to" debe ser posterior a "from"'
    );
  }

  if (to.getTime() - from.getTime() > MAX_RANGE_DAYS * MS_PER_DAY) {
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

  const { from, to } = resolveRange(query);
  const dayFrom = startOfUTCDay(from);
  const dayTo = endOfUTCDay(to);

  const pets = await prisma.pet.findMany({
    where: {
      userId,
      ...(query.petId ? { id: query.petId } : {}),
    },
    select: { id: true, name: true },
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
        nextDueDate: { gte: dayFrom, lte: dayTo },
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
        status: { in: ['PENDING', 'RESCHEDULED'] },
        scheduledAt: { gte: from, lte: to },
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

  for (const record of healthRecords) {
    if (!record.nextDueDate) continue;
    if (record.nextDueDate < dayFrom || record.nextDueDate > dayTo) continue;

    const category = healthRecordCategory(record.type);
    if (query.category && query.category !== category) continue;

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

  for (const appointment of appointments) {
    if (
      appointment.status !== 'PENDING' &&
      appointment.status !== 'RESCHEDULED'
    ) {
      continue;
    }

    const scheduled = appointment.scheduledAt;
    if (scheduled < from || scheduled > to) continue;
    if (query.category && query.category !== 'APPOINTMENT') continue;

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

  for (const plan of nutritionPlans) {
    if (!plan.reminderActive) continue;
    if (query.category && query.category !== 'NUTRITION') continue;

    for (
      let cursor = dayFrom;
      cursor.getTime() <= dayTo.getTime();
      cursor = new Date(cursor.getTime() + MS_PER_DAY)
    ) {
      const dateStr = cursor.toISOString().slice(0, 10);

      for (const time of plan.feedingTimes) {
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) continue;

        const dueDate = localDateTimeToUtc(dateStr, time, timeZone);
        if (dueDate < from || dueDate > to) continue;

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
  options: { petId?: string; days?: number; timeZone?: string } = {}
): Promise<CareEvent[]> => {
  const now = new Date();
  const to = new Date(now.getTime() + (options.days ?? DEFAULT_RANGE_DAYS) * MS_PER_DAY);

  return getCareEvents(userId, {
    petId: options.petId,
    from: now.toISOString(),
    to: to.toISOString(),
    timezone: options.timeZone,
  });
};