import 'dotenv/config';

import bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient, type Prisma } from '../src/generated/prisma/client.js';

const ALLOWED_ENVIRONMENTS = new Set(['development', 'test']);
const BCRYPT_ROUNDS = 12;
const DEMO_PASSWORD = 'DemoPass123';
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const SEED_USERS = [
  {
    id: '10000000-0000-4000-8000-000000000001',
    name: 'Ana Torres',
    email: 'ana.demo@example.com',
  },
  {
    id: '10000000-0000-4000-8000-000000000002',
    name: 'Bruno Gómez',
    email: 'bruno.demo@example.com',
  },
  {
    id: '10000000-0000-4000-8000-000000000003',
    name: 'Carla Díaz',
    email: 'carla.demo@example.com',
  },
] as const;

type SeedUser = (typeof SEED_USERS)[number];

interface SeedPet {
  id: string;
  userId: string;
  name: string;
  species: 'Perro' | 'Gato' | 'Otro';
  breed: string;
  ageInMonths: number;
  weight: number;
  healthBackground: Prisma.InputJsonValue;
}

interface SeedProfessional {
  id: string;
  userId: string;
  name: string;
  type: 'VETERINARIAN' | 'CLINIC';
  phone: string;
  address: string;
  email: string;
  website: string | null;
  notes: string | null;
}

interface SeedHealthRecord {
  id: string;
  petId: string;
  type: 'VACCINE' | 'DEWORMING' | 'VET_VISIT';
  title: string;
  visitReason: 'GENERAL' | 'FOLLOW_UP' | 'SURGERY' | 'URGENCY' | null;
  dosage: string | null;
  appliedDate: Date;
  nextDueDate: Date | null;
  notes: string | null;
}

interface SeedNutritionPlan {
  id: string;
  petId: string;
  dietType: 'BALANCED' | 'SOFT' | 'LOW_CARB' | 'SUPPLEMENT' | 'OTHER';
  foodDescription: string;
  portionGrams: number | null;
  feedingTimes: string[];
  reminderActive: boolean;
}

interface SeedAppointment {
  id: string;
  petId: string;
  professionalId: string | null;
  title: string;
  scheduledAt: Date;
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED';
  notes: string | null;
  healthRecordId: string | null;
}

const getUtcDay = (date = new Date()): Date =>
  new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );

const dateOnly = (daysFromToday: number): Date =>
  new Date(getUtcDay().getTime() + daysFromToday * MS_PER_DAY);

const dateTime = (
  daysFromToday: number,
  hours: number,
  minutes: number
): Date => {
  const date = dateOnly(daysFromToday);
  date.setUTCHours(hours, minutes, 0, 0);
  return date;
};

const assertSeedAllowed = (): string => {
  const nodeEnv = process.env.NODE_ENV?.trim();

  if (!nodeEnv) {
    throw new Error(
      'NODE_ENV is required to run the seed. Use development or test.'
    );
  }

  if (nodeEnv === 'production' || !ALLOWED_ENVIRONMENTS.has(nodeEnv)) {
    throw new Error(
      `Seed execution is not allowed in NODE_ENV="${nodeEnv}". Only development and test environments are authorized.`
    );
  }

  const connectionString =
    process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim();

  if (!connectionString) {
    throw new Error('DIRECT_URL or DATABASE_URL is required to run the seed.');
  }

  return connectionString;
};

const getDatabaseHost = (connectionString: string): string => {
  try {
    return new URL(connectionString).host;
  } catch {
    return 'unknown';
  }
};

const getSeedPets = (): SeedPet[] => [
  {
    id: '20000000-0000-4000-8000-000000000001',
    userId: SEED_USERS[0].id,
    name: 'Luna',
    species: 'Perro',
    breed: 'Labrador Retriever',
    ageInMonths: 36,
    weight: 24.5,
    healthBackground: {
      conditions: [
        {
          name: 'Dermatitis alérgica',
          diagnosedAt: '2024-06',
          status: 'CONTROLLED',
          notes: 'Controlada con baños medicados y dieta específica.',
        },
      ],
      allergies: ['Pulgas'],
      currentMedications: [
        {
          name: 'Apoquel',
          instructions: '5 mg cada 12 horas durante brotes.',
        },
      ],
    },
  },
  {
    id: '20000000-0000-4000-8000-000000000002',
    userId: SEED_USERS[0].id,
    name: 'Milo',
    species: 'Gato',
    breed: 'Mestizo',
    ageInMonths: 18,
    weight: 4.2,
    healthBackground: {
      conditions: [],
      allergies: ['Pollo'],
      currentMedications: [],
    },
  },
  {
    id: '20000000-0000-4000-8000-000000000003',
    userId: SEED_USERS[1].id,
    name: 'Rocky',
    species: 'Perro',
    breed: 'Bulldog Francés',
    ageInMonths: 60,
    weight: 12.8,
    healthBackground: {
      conditions: [
        {
          name: 'Displasia de cadera',
          diagnosedAt: '2023-03',
          status: 'ACTIVE',
          notes:
            'Control periódico con antiinflamatorios y ejercicio moderado.',
        },
      ],
      allergies: [],
      currentMedications: [
        {
          name: 'Omega 3',
          instructions: '1 cápsula diaria con el alimento.',
        },
      ],
    },
  },
  {
    id: '20000000-0000-4000-8000-000000000004',
    userId: SEED_USERS[2].id,
    name: 'Nala',
    species: 'Gato',
    breed: 'Siamés',
    ageInMonths: 24,
    weight: 3.8,
    healthBackground: {
      conditions: [],
      allergies: [],
      currentMedications: [],
    },
  },
];

const getSeedProfessionals = (): SeedProfessional[] => [
  {
    id: '30000000-0000-4000-8000-000000000001',
    userId: SEED_USERS[0].id,
    name: 'Clínica Veterinaria San Bernardo',
    type: 'CLINIC',
    phone: '+54 11 5555-0101',
    address: 'Av. San Martín 1250, Buenos Aires',
    email: 'contacto@clinicasanbernardo.example.com',
    website: 'https://clinicasanbernardo.example.com',
    notes: 'Atención de urgencias de lunes a sábado.',
  },
  {
    id: '30000000-0000-4000-8000-000000000002',
    userId: SEED_USERS[0].id,
    name: 'Dra. Laura Méndez',
    type: 'VETERINARIAN',
    phone: '+54 11 5555-0102',
    address: 'Av. San Martín 1250, Buenos Aires',
    email: 'laura.mendez@example.com',
    website: null,
    notes: 'Dermatología y control clínico de perros y gatos.',
  },
  {
    id: '30000000-0000-4000-8000-000000000003',
    userId: SEED_USERS[1].id,
    name: 'Centro Veterinario del Parque',
    type: 'CLINIC',
    phone: '+54 11 5555-0201',
    address: 'Av. del Parque 480, Buenos Aires',
    email: 'contacto@vetdelparque.example.com',
    website: 'https://vetdelparque.example.com',
    notes: 'Especialistas en traumatología y rehabilitación.',
  },
  {
    id: '30000000-0000-4000-8000-000000000004',
    userId: SEED_USERS[2].id,
    name: 'Dr. Martín Suárez',
    type: 'VETERINARIAN',
    phone: '+54 11 5555-0301',
    address: 'Calle Florida 820, Buenos Aires',
    email: 'martin.suarez@example.com',
    website: null,
    notes: 'Medicina felina.',
  },
];

const getSeedHealthRecords = (): SeedHealthRecord[] => [
  {
    id: '40000000-0000-4000-8000-000000000001',
    petId: '20000000-0000-4000-8000-000000000001',
    type: 'VACCINE',
    title: 'Vacuna antirrábica',
    visitReason: null,
    dosage: '1 dosis anual',
    appliedDate: dateOnly(-362),
    nextDueDate: dateOnly(3),
    notes: 'Refuerzo anual. Se aplicó en el lomo.',
  },
  {
    id: '40000000-0000-4000-8000-000000000002',
    petId: '20000000-0000-4000-8000-000000000001',
    type: 'VACCINE',
    title: 'Vacuna séxtuple',
    visitReason: null,
    dosage: '1 dosis anual',
    appliedDate: dateOnly(-380),
    nextDueDate: dateOnly(-15),
    notes: 'Refuerzo pendiente.',
  },
  {
    id: '40000000-0000-4000-8000-000000000003',
    petId: '20000000-0000-4000-8000-000000000001',
    type: 'DEWORMING',
    title: 'Desparasitación interna',
    visitReason: null,
    dosage: '1 comprimido según peso',
    appliedDate: dateOnly(-30),
    nextDueDate: dateOnly(5),
    notes: 'Próxima dosis al cumplir el mes.',
  },
  {
    id: '40000000-0000-4000-8000-000000000004',
    petId: '20000000-0000-4000-8000-000000000001',
    type: 'VET_VISIT',
    title: 'Control dermatológico',
    visitReason: 'FOLLOW_UP',
    dosage: null,
    appliedDate: dateOnly(-30),
    nextDueDate: dateOnly(20),
    notes:
      'Evolución favorable de la dermatitis. Continuar con baños semanales.',
  },
  {
    id: '40000000-0000-4000-8000-000000000005',
    petId: '20000000-0000-4000-8000-000000000002',
    type: 'VACCINE',
    title: 'Triple felina',
    visitReason: null,
    dosage: '1 dosis anual',
    appliedDate: dateOnly(-340),
    nextDueDate: dateOnly(12),
    notes: 'Refuerzo anual programado.',
  },
  {
    id: '40000000-0000-4000-8000-000000000006',
    petId: '20000000-0000-4000-8000-000000000002',
    type: 'DEWORMING',
    title: 'Desparasitación interna',
    visitReason: null,
    dosage: '1 comprimido',
    appliedDate: dateOnly(-45),
    nextDueDate: dateOnly(-10),
    notes: 'Desparasitación vencida.',
  },
  {
    id: '40000000-0000-4000-8000-000000000007',
    petId: '20000000-0000-4000-8000-000000000002',
    type: 'VET_VISIT',
    title: 'Consulta general',
    visitReason: 'GENERAL',
    dosage: null,
    appliedDate: dateOnly(-20),
    nextDueDate: dateOnly(25),
    notes: 'Estado general normal. Control de peso en la próxima visita.',
  },
  {
    id: '40000000-0000-4000-8000-000000000008',
    petId: '20000000-0000-4000-8000-000000000003',
    type: 'VACCINE',
    title: 'Vacuna antirrábica',
    visitReason: null,
    dosage: '1 dosis anual',
    appliedDate: dateOnly(-300),
    nextDueDate: dateOnly(60),
    notes: 'Sin reacciones adversas.',
  },
  {
    id: '40000000-0000-4000-8000-000000000009',
    petId: '20000000-0000-4000-8000-000000000003',
    type: 'DEWORMING',
    title: 'Desparasitación interna',
    visitReason: null,
    dosage: '1 comprimido según peso',
    appliedDate: dateOnly(-25),
    nextDueDate: dateOnly(4),
    notes: 'Administrar con alimento.',
  },
  {
    id: '40000000-0000-4000-8000-000000000010',
    petId: '20000000-0000-4000-8000-000000000003',
    type: 'VET_VISIT',
    title: 'Control de displasia',
    visitReason: 'FOLLOW_UP',
    dosage: null,
    appliedDate: dateOnly(-40),
    nextDueDate: dateOnly(14),
    notes: 'Mantener ejercicio moderado y control de peso.',
  },
  {
    id: '40000000-0000-4000-8000-000000000011',
    petId: '20000000-0000-4000-8000-000000000004',
    type: 'VACCINE',
    title: 'Triple felina',
    visitReason: null,
    dosage: '1 dosis anual',
    appliedDate: dateOnly(-200),
    nextDueDate: dateOnly(2),
    notes: 'Refuerzo próximo.',
  },
  {
    id: '40000000-0000-4000-8000-000000000012',
    petId: '20000000-0000-4000-8000-000000000004',
    type: 'DEWORMING',
    title: 'Desparasitación interna',
    visitReason: null,
    dosage: '1 comprimido',
    appliedDate: dateOnly(-20),
    nextDueDate: dateOnly(7),
    notes: 'Control mensual.',
  },
  {
    id: '40000000-0000-4000-8000-000000000013',
    petId: '20000000-0000-4000-8000-000000000004',
    type: 'VET_VISIT',
    title: 'Consulta general',
    visitReason: 'GENERAL',
    dosage: null,
    appliedDate: dateOnly(-10),
    nextDueDate: dateOnly(-5),
    notes: 'Seguimiento vencido. Solicitar turno.',
  },
];

const getSeedNutritionPlans = (): SeedNutritionPlan[] => [
  {
    id: '50000000-0000-4000-8000-000000000001',
    petId: '20000000-0000-4000-8000-000000000001',
    dietType: 'BALANCED',
    foodDescription: 'Alimento balanceado premium para adulto',
    portionGrams: 350,
    feedingTimes: ['07:30', '19:30'],
    reminderActive: true,
  },
  {
    id: '50000000-0000-4000-8000-000000000002',
    petId: '20000000-0000-4000-8000-000000000002',
    dietType: 'LOW_CARB',
    foodDescription: 'Alimento húmedo bajo en carbohidratos',
    portionGrams: 85,
    feedingTimes: ['08:00', '20:00'],
    reminderActive: true,
  },
  {
    id: '50000000-0000-4000-8000-000000000003',
    petId: '20000000-0000-4000-8000-000000000003',
    dietType: 'SOFT',
    foodDescription: 'Alimento blando para adulto mayor',
    portionGrams: 300,
    feedingTimes: ['08:30', '18:30'],
    reminderActive: true,
  },
  {
    id: '50000000-0000-4000-8000-000000000004',
    petId: '20000000-0000-4000-8000-000000000004',
    dietType: 'BALANCED',
    foodDescription: 'Alimento balanceado para gato adulto',
    portionGrams: 70,
    feedingTimes: ['09:00', '21:00'],
    reminderActive: false,
  },
];

const getSeedAppointments = (): SeedAppointment[] => [
  {
    id: '60000000-0000-4000-8000-000000000001',
    petId: '20000000-0000-4000-8000-000000000001',
    professionalId: '30000000-0000-4000-8000-000000000002',
    title: 'Control dermatológico',
    scheduledAt: dateTime(-30, 10, 30),
    status: 'COMPLETED',
    notes: 'Turno completado con seguimiento dermatológico.',
    healthRecordId: '40000000-0000-4000-8000-000000000004',
  },
  {
    id: '60000000-0000-4000-8000-000000000002',
    petId: '20000000-0000-4000-8000-000000000001',
    professionalId: '30000000-0000-4000-8000-000000000001',
    title: 'Vacunación anual',
    scheduledAt: dateTime(3, 9, 0),
    status: 'PENDING',
    notes: 'Llevar carnet de vacunación.',
    healthRecordId: null,
  },
  {
    id: '60000000-0000-4000-8000-000000000003',
    petId: '20000000-0000-4000-8000-000000000002',
    professionalId: '30000000-0000-4000-8000-000000000001',
    title: 'Control general',
    scheduledAt: dateTime(5, 15, 30),
    status: 'RESCHEDULED',
    notes: 'Reprogramado a pedido del tutor.',
    healthRecordId: null,
  },
  {
    id: '60000000-0000-4000-8000-000000000004',
    petId: '20000000-0000-4000-8000-000000000003',
    professionalId: '30000000-0000-4000-8000-000000000003',
    title: 'Revisión de cadera',
    scheduledAt: dateTime(4, 11, 0),
    status: 'PENDING',
    notes: 'Traer estudios anteriores.',
    healthRecordId: null,
  },
  {
    id: '60000000-0000-4000-8000-000000000005',
    petId: '20000000-0000-4000-8000-000000000003',
    professionalId: '30000000-0000-4000-8000-000000000003',
    title: 'Consulta cancelada',
    scheduledAt: dateTime(6, 16, 0),
    status: 'CANCELLED',
    notes: 'Cancelado por el tutor.',
    healthRecordId: null,
  },
  {
    id: '60000000-0000-4000-8000-000000000006',
    petId: '20000000-0000-4000-8000-000000000004',
    professionalId: '30000000-0000-4000-8000-000000000004',
    title: 'Control felino',
    scheduledAt: dateTime(2, 12, 0),
    status: 'PENDING',
    notes: 'Control anual.',
    healthRecordId: null,
  },
];

const ensureUserCanBeSeeded = async (
  prisma: PrismaClient,
  user: SeedUser
): Promise<void> => {
  const [existingByEmail, existingById] = await Promise.all([
    prisma.user.findUnique({
      where: { email: user.email },
      select: { id: true },
    }),
    prisma.user.findUnique({
      where: { id: user.id },
      select: { email: true },
    }),
  ]);

  if (existingByEmail && existingByEmail.id !== user.id) {
    throw new Error(
      `Cannot seed user ${user.email}: the email already belongs to another user (${existingByEmail.id}).`
    );
  }

  if (existingById && existingById.email !== user.email) {
    throw new Error(
      `Cannot seed user ${user.id}: the ID already belongs to another email (${existingById.email}).`
    );
  }
};

const ensureRecordOwnership = async (
  label: string,
  id: string,
  existingOwnerId: string | undefined,
  expectedOwnerId: string
): Promise<void> => {
  if (existingOwnerId && existingOwnerId !== expectedOwnerId) {
    throw new Error(
      `Cannot seed ${label} ${id}: it already belongs to another resource.`
    );
  }
};

const main = async (): Promise<void> => {
  const connectionString = assertSeedAllowed();
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });

  console.log(
    `Running development seed against database host: ${getDatabaseHost(connectionString)}`
  );

  try {
    for (const user of SEED_USERS) {
      await ensureUserCanBeSeeded(prisma, user);
    }

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, BCRYPT_ROUNDS);

    for (const user of SEED_USERS) {
      await prisma.user.upsert({
        where: { id: user.id },
        update: {},
        create: {
          id: user.id,
          name: user.name,
          email: user.email,
          passwordHash,
        },
      });
    }

    const pets = getSeedPets();

    for (const pet of pets) {
      const existing = await prisma.pet.findUnique({
        where: { id: pet.id },
        select: { userId: true },
      });

      await ensureRecordOwnership('pet', pet.id, existing?.userId, pet.userId);

      await prisma.pet.upsert({
        where: { id: pet.id },
        update: {
          name: pet.name,
          species: pet.species,
          breed: pet.breed,
          ageInMonths: pet.ageInMonths,
          weight: pet.weight,
          healthBackground: pet.healthBackground,
          userId: pet.userId,
        },
        create: {
          id: pet.id,
          name: pet.name,
          species: pet.species,
          breed: pet.breed,
          ageInMonths: pet.ageInMonths,
          weight: pet.weight,
          healthBackground: pet.healthBackground,
          userId: pet.userId,
        },
      });
    }

    const professionals = getSeedProfessionals();

    for (const professional of professionals) {
      const existing = await prisma.professional.findUnique({
        where: { id: professional.id },
        select: { userId: true },
      });

      await ensureRecordOwnership(
        'professional',
        professional.id,
        existing?.userId,
        professional.userId
      );

      await prisma.professional.upsert({
        where: { id: professional.id },
        update: {
          name: professional.name,
          type: professional.type,
          phone: professional.phone,
          address: professional.address,
          email: professional.email,
          website: professional.website,
          notes: professional.notes,
          userId: professional.userId,
        },
        create: {
          id: professional.id,
          name: professional.name,
          type: professional.type,
          phone: professional.phone,
          address: professional.address,
          email: professional.email,
          website: professional.website,
          notes: professional.notes,
          userId: professional.userId,
        },
      });
    }

    const healthRecords = getSeedHealthRecords();

    for (const record of healthRecords) {
      const existing = await prisma.healthRecord.findUnique({
        where: { id: record.id },
        select: { petId: true },
      });

      await ensureRecordOwnership(
        'health record',
        record.id,
        existing?.petId,
        record.petId
      );

      await prisma.healthRecord.upsert({
        where: { id: record.id },
        update: {
          type: record.type,
          title: record.title,
          visitReason: record.visitReason,
          dosage: record.dosage,
          appliedDate: record.appliedDate,
          nextDueDate: record.nextDueDate,
          notes: record.notes,
          petId: record.petId,
        },
        create: {
          id: record.id,
          type: record.type,
          title: record.title,
          visitReason: record.visitReason,
          dosage: record.dosage,
          appliedDate: record.appliedDate,
          nextDueDate: record.nextDueDate,
          notes: record.notes,
          petId: record.petId,
        },
      });
    }

    const nutritionPlans = getSeedNutritionPlans();

    for (const plan of nutritionPlans) {
      const existing = await prisma.nutritionPlan.findUnique({
        where: { id: plan.id },
        select: { petId: true },
      });

      await ensureRecordOwnership(
        'nutrition plan',
        plan.id,
        existing?.petId,
        plan.petId
      );

      await prisma.nutritionPlan.upsert({
        where: { id: plan.id },
        update: {
          dietType: plan.dietType,
          foodDescription: plan.foodDescription,
          portionGrams: plan.portionGrams,
          feedingTimes: plan.feedingTimes,
          reminderActive: plan.reminderActive,
          petId: plan.petId,
        },
        create: {
          id: plan.id,
          dietType: plan.dietType,
          foodDescription: plan.foodDescription,
          portionGrams: plan.portionGrams,
          feedingTimes: plan.feedingTimes,
          reminderActive: plan.reminderActive,
          petId: plan.petId,
        },
      });
    }

    const appointments = getSeedAppointments();

    for (const appointment of appointments) {
      const existing = await prisma.appointment.findUnique({
        where: { id: appointment.id },
        select: { petId: true },
      });

      await ensureRecordOwnership(
        'appointment',
        appointment.id,
        existing?.petId,
        appointment.petId
      );

      await prisma.appointment.upsert({
        where: { id: appointment.id },
        update: {
          petId: appointment.petId,
          professionalId: appointment.professionalId,
          title: appointment.title,
          scheduledAt: appointment.scheduledAt,
          status: appointment.status,
          notes: appointment.notes,
          healthRecordId: appointment.healthRecordId,
        },
        create: {
          id: appointment.id,
          petId: appointment.petId,
          professionalId: appointment.professionalId,
          title: appointment.title,
          scheduledAt: appointment.scheduledAt,
          status: appointment.status,
          notes: appointment.notes,
          healthRecordId: appointment.healthRecordId,
        },
      });
    }

    console.log('Seed completed successfully:');
    console.log(`- Users: ${SEED_USERS.length}`);
    console.log(`- Pets: ${pets.length}`);
    console.log(`- Professionals: ${professionals.length}`);
    console.log(`- Health records: ${healthRecords.length}`);
    console.log(`- Nutrition plans: ${nutritionPlans.length}`);
    console.log(`- Appointments: ${appointments.length}`);
    console.log(`Demo password for seeded users: ${DEMO_PASSWORD}`);
  } finally {
    await prisma.$disconnect();
  }
};

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Seed failed: ${message}`);
  process.exitCode = 1;
});
