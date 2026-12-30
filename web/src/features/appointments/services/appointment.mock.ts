import { petMockService } from '@/features/pets/services/pet.mock';
import { professionalsMockService } from '@/features/professionals/services/professionals.mock';
import type { Appointment, AppointmentProfessional } from '@/types/api';
import type {
  CreateAppointmentPayload,
  UpdateAppointmentPayload,
  UpdateAppointmentStatusPayload,
} from '../types/appointment.types';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Fechas relativas a hoy para que los turnos de ejemplo no caduquen. */
const daysFromNow = (days: number, hours: number, minutes = 0): string => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
};

const CLINIC: AppointmentProfessional = {
  name: 'Clínica Huellitas',
  type: 'CLINIC',
  phone: '+54 11 5555-5678',
  address: 'Av. Siempre Viva 123, CABA',
};

const baseAppointment = {
  notes: null,
  professionalId: null,
  professional: null,
  professionalSnapshot: null,
  healthRecordId: null,
};

// Las mascotas y profesionales corresponden a pet.mock.ts y professionals.mock.ts.
let mockAppointments: Appointment[] = [
  {
    ...baseAppointment,
    id: 'appointment-01',
    petId: 'pet-01',
    pet: { id: 'pet-01', name: 'Max' },
    title: 'Revisión de cadera',
    scheduledAt: daysFromNow(5, 16, 30),
    status: 'PENDING',
    notes: 'Llevar las radiografías anteriores.',
    professionalId: 'professional-002',
    professional: CLINIC,
  },
  {
    ...baseAppointment,
    id: 'appointment-02',
    petId: 'pet-02',
    pet: { id: 'pet-02', name: 'Luna' },
    title: 'Control de peso',
    scheduledAt: daysFromNow(12, 9),
    status: 'RESCHEDULED',
  },
  {
    ...baseAppointment,
    id: 'appointment-03',
    petId: 'pet-02',
    pet: { id: 'pet-02', name: 'Luna' },
    title: 'Limpieza dental',
    scheduledAt: daysFromNow(-2, 11),
    status: 'PENDING',
  },
  {
    ...baseAppointment,
    id: 'appointment-04',
    petId: 'pet-01',
    pet: { id: 'pet-01', name: 'Max' },
    title: 'Control anual',
    scheduledAt: daysFromNow(-40, 10, 15),
    status: 'COMPLETED',
    professionalSnapshot: {
      name: 'Dr. Andrés Ruiz',
      type: 'VETERINARIAN',
      phone: '+54 11 5555-9012',
      address: 'Belgrano 250, CABA',
    },
    healthRecordId: 'health-record-01',
  },
  {
    ...baseAppointment,
    id: 'appointment-05',
    petId: 'pet-01',
    pet: { id: 'pet-01', name: 'Max' },
    title: 'Baño medicado',
    scheduledAt: daysFromNow(-15, 18),
    status: 'CANCELLED',
  },
];

const findActive = (id: string): Appointment => {
  const appointment = mockAppointments.find((item) => item.id === id);
  if (!appointment) throw new Error('Turno no encontrado');
  if (!['PENDING', 'RESCHEDULED'].includes(appointment.status)) {
    throw new Error('La transición de estado del turno no está permitida');
  }
  return appointment;
};

const resolveProfessional = async (
  professionalId?: string | null,
): Promise<Pick<Appointment, 'professionalId' | 'professional'>> => {
  if (!professionalId) return { professionalId: null, professional: null };

  const professionals = await professionalsMockService.getAll();
  const found = professionals.find((item) => item.id === professionalId);
  if (!found) throw new Error('Profesional no encontrado');

  const { name, type, phone, address } = found;
  return { professionalId, professional: { name, type, phone, address } };
};

const save = (appointment: Appointment): Appointment => {
  mockAppointments = mockAppointments.map((item) =>
    item.id === appointment.id ? appointment : item,
  );
  return appointment;
};

export const appointmentMockService = {
  async getAll(): Promise<Appointment[]> {
    await delay(450);
    return [...mockAppointments].sort((a, b) =>
      a.scheduledAt.localeCompare(b.scheduledAt),
    );
  },

  async create(payload: CreateAppointmentPayload): Promise<Appointment> {
    await delay(300);
    const { id, name } = await petMockService.getById(payload.petId);
    const appointment: Appointment = {
      ...baseAppointment,
      ...payload,
      ...(await resolveProfessional(payload.professionalId)),
      id: `appointment-${Date.now()}`,
      pet: { id, name },
      notes: payload.notes ?? null,
      status: 'PENDING',
    };
    mockAppointments = [...mockAppointments, appointment];
    return appointment;
  },

  async update(
    id: string,
    payload: UpdateAppointmentPayload,
  ): Promise<Appointment> {
    await delay(300);
    const updated: Appointment = { ...findActive(id), ...payload };

    if (payload.petId) {
      const pet = await petMockService.getById(payload.petId);
      updated.pet = { id: pet.id, name: pet.name };
    }
    if (payload.professionalId !== undefined) {
      Object.assign(updated, await resolveProfessional(payload.professionalId));
      updated.professionalSnapshot = null;
    }
    if (payload.scheduledAt) updated.status = 'RESCHEDULED';

    return save(updated);
  },

  async updateStatus(
    id: string,
    payload: UpdateAppointmentStatusPayload,
  ): Promise<Appointment> {
    await delay(500);
    const updated: Appointment = { ...findActive(id), status: payload.status };

    if (payload.status === 'RESCHEDULED') {
      updated.scheduledAt = payload.scheduledAt;
    }
    if (payload.status === 'COMPLETED' && payload.createHealthRecord) {
      updated.healthRecordId = `health-record-${Date.now()}`;
    }

    return save(updated);
  },
};
