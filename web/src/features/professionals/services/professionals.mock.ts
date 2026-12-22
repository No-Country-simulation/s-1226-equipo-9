import type {
  Professional,
  ProfessionalPayload,
} from "@/types/api";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let mockProfessionals: Professional[] = [
  {
    id: "professional-001",
    name: "Dra. Laura Pérez",
    type: "VETERINARIAN",
    phone: "+54 9 11 5555-1234",
    address: "Calle 10 456, La Plata",
    email: "laura.perez@veterinaria.com",
    website: null,
    notes: "Especialista en felinos",
  },
  {
    id: "professional-002",
    name: "Clínica Huellitas",
    type: "CLINIC",
    phone: "+54 11 5555-5678",
    address: "Av. Siempre Viva 123, CABA",
    email: null,
    website: "https://huellitas.example.com",
    notes: "Atiende urgencias",
  },
  {
    id: "professional-003",
    name: "Dr. Martín Gómez",
    type: "VETERINARIAN",
    phone: "+54 261 555-8890",
    address: "San Martín 789, Godoy Cruz",
    email: null,
    website: null,
    notes: null,
  },
];

let nextId = mockProfessionals.length + 1;

const generateId = () => `professional-${String(nextId++).padStart(3, "0")}`;

const normalizePayload = (payload: ProfessionalPayload) => ({
  name: payload.name.trim(),
  type: payload.type,
  phone: payload.phone.trim(),
  address: payload.address.trim(),
  email: payload.email?.trim() ? payload.email.trim() : null,
  website: payload.website?.trim() ? payload.website.trim() : null,
  notes: payload.notes?.trim() ? payload.notes.trim() : null,
});

export const professionalsMockService = {
  async getAll(): Promise<Professional[]> {
    await delay(600);
    return [...mockProfessionals];
  },

  async create(payload: ProfessionalPayload): Promise<Professional> {
    await delay(700);

    // Caso de uso: Error de servidor (500)
    if (payload.name.toLowerCase() === "error") {
      throw new Error("No se pudo guardar el profesional. Intenta nuevamente.");
    }

    const now = new Date().toISOString();
    const professional: Professional = {
      id: generateId(),
      ...normalizePayload(payload),
      createdAt: now,
      updatedAt: now,
    };

    mockProfessionals = [professional, ...mockProfessionals];
    return professional;
  },

  async update(id: string, payload: ProfessionalPayload): Promise<Professional> {
    await delay(700);

    const index = mockProfessionals.findIndex((item) => item.id === id);

    // Caso de uso: Recurso no encontrado (404)
    if (index === -1) {
      throw new Error("El profesional no existe o ya fue eliminado.");
    }

    const updated: Professional = {
      ...mockProfessionals[index],
      ...normalizePayload(payload),
      updatedAt: new Date().toISOString(),
    };

    mockProfessionals = mockProfessionals.map((item) =>
      item.id === id ? updated : item
    );
    return updated;
  },

  async delete(id: string): Promise<void> {
    await delay(600);

    const exists = mockProfessionals.some((item) => item.id === id);

    if (!exists) {
      throw new Error("El profesional no existe o ya fue eliminado.");
    }

    mockProfessionals = mockProfessionals.filter((item) => item.id !== id);
  },
};
