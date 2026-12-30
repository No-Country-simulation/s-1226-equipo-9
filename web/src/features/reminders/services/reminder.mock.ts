import { appointmentMockService } from '@/features/appointments/services/appointment.mock';
import { healthRecordMockService } from '@/features/health/services/healthRecord.mock';
import { petMockService } from '@/features/pets/services/pet.mock';
import type { CareAlert, CareEvent, HealthRecordType } from '@/types/api';
import { addDays, getToday, parseDay } from '@/utils/calendar';
import { getEventDay } from '../utils/careEvents';

const HEALTH_CATEGORIES = {
  VACCINE: 'VACCINE',
  DEWORMING: 'DEWORMING',
  VET_VISIT: 'VET_FOLLOW_UP',
} as const satisfies Record<HealthRecordType, CareEvent['category']>;

// Los petId corresponden a las mascotas de pet.mock.ts.
const MOCK_FEEDING_PLANS = [
  {
    id: 'nutrition-01',
    petId: 'pet-01',
    foodDescription: 'Alimento adulto raza grande',
    portionGrams: 350,
    feedingTimes: ['08:00', '20:00'],
  },
  {
    id: 'nutrition-02',
    petId: 'pet-02',
    foodDescription: 'Alimento para gatitos',
    portionGrams: 60,
    feedingTimes: ['07:30', '14:00', '21:00'],
  },
];

const getAppointmentEvents = async (): Promise<CareEvent[]> => {
  const appointments = await appointmentMockService.getAll();
  return appointments
    .filter(({ status }) => status === 'PENDING' || status === 'RESCHEDULED')
    .map((appointment) => ({
      id: `appointment:${appointment.id}:${appointment.scheduledAt}`,
      category: 'APPOINTMENT',
      sourceId: appointment.id,
      petId: appointment.petId,
      petName: appointment.pet.name,
      title: appointment.title,
      description: appointment.notes,
      dueDate: appointment.scheduledAt,
      allDay: false,
      status: appointment.status,
      metadata: {
        professional:
          appointment.professional ?? appointment.professionalSnapshot,
      },
    }));
};

const getHealthEvents = async (): Promise<CareEvent[]> => {
  const pets = await petMockService.getAll();
  const eventsByPet = await Promise.all(
    pets.map(async (pet) => {
      const records = await healthRecordMockService.getAll(pet.id);
      return records.flatMap(({ nextDueDate, ...record }): CareEvent[] =>
        nextDueDate
          ? [
              {
                id: `health-record:${record.id}:${nextDueDate}`,
                category: HEALTH_CATEGORIES[record.type],
                sourceId: record.id,
                petId: pet.id,
                petName: pet.name,
                title: record.title,
                description: record.notes ?? null,
                dueDate: `${nextDueDate.slice(0, 10)}T00:00:00.000Z`,
                allDay: true,
                status: null,
                metadata: {},
              },
            ]
          : [],
      );
    }),
  );
  return eventsByPet.flat();
};

const getFeedingEvents = async (
  startDate: string,
  endDate: string,
): Promise<CareEvent[]> => {
  const pets = await petMockService.getAll();
  const events: CareEvent[] = [];

  for (let day = startDate; day <= endDate; day = addDays(day, 1)) {
    for (const plan of MOCK_FEEDING_PLANS) {
      const pet = pets.find(({ id }) => id === plan.petId);
      if (!pet) continue;

      for (const time of plan.feedingTimes) {
        events.push({
          id: `nutrition:${plan.id}:${day}:${time}`,
          category: 'NUTRITION',
          sourceId: plan.id,
          petId: pet.id,
          petName: pet.name,
          title: `Alimentación: ${plan.foodDescription}`,
          description: null,
          dueDate: new Date(`${day}T${time}`).toISOString(),
          allDay: false,
          status: null,
          metadata: {
            foodDescription: plan.foodDescription,
            portionGrams: plan.portionGrams,
          },
        });
      }
    }
  }
  return events;
};

const getEvents = async (
  startDate: string,
  endDate: string,
): Promise<CareEvent[]> => {
  const events = await Promise.all([
    getAppointmentEvents(),
    getHealthEvents(),
    getFeedingEvents(startDate, endDate),
  ]);

  return events
    .flat()
    .filter((event) => {
      const day = getEventDay(event);
      return day >= startDate && day <= endDate;
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
};

const UPCOMING_DAYS = 7;
const OVERDUE_DAYS = 30;
const MS_PER_DAY = 86_400_000;

const toAlert = (event: CareEvent, today: string): CareAlert => {
  const day = getEventDay(event);
  const distance = parseDay(day).getTime() - parseDay(today).getTime();

  return {
    ...event,
    isOverdue: event.allDay
      ? day < today
      : new Date(event.dueDate).getTime() < Date.now(),
    daysUntilDue: Math.round(distance / MS_PER_DAY),
  };
};

export const reminderMockService = {
  getCalendar: getEvents,

  async getAlerts(): Promise<CareAlert[]> {
    const today = getToday();
    const events = await getEvents(
      addDays(today, -OVERDUE_DAYS),
      addDays(today, UPCOMING_DAYS),
    );

    return events
      .map((event) => toAlert(event, today))
      .filter((alert) => !(alert.isOverdue && alert.category === 'NUTRITION'))
      .sort((a, b) => Number(b.isOverdue) - Number(a.isOverdue));
  },
};
