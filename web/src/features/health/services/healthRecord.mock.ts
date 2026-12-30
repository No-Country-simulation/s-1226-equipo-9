import type { HealthRecord } from '@/types/api';
import type {
  CreateHealthRecordPayload,
  UpdateHealthRecordPayload,
} from '../types/healthRecord.types';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Los petId corresponden a las mascotas de pet.mock.ts.
let mockHealthRecords: HealthRecord[] = [
  {
    id: 'health-record-01',
    petId: 'pet-01',
    type: 'VET_VISIT',
    title: 'Revisión de cadera',
    visitReason: 'FOLLOW_UP',
    dosage: null,
    appliedDate: '2026-11-18',
    nextDueDate: '2027-01-15',
    notes: 'Radiografía sin cambios. Mantener peso.',
    attachmentUrl: null,
  },
  {
    id: 'health-record-02',
    petId: 'pet-01',
    type: 'DEWORMING',
    title: 'Drontal Plus',
    visitReason: null,
    dosage: '1 comprimido (35 kg)',
    appliedDate: '2026-10-04',
    nextDueDate: '2027-01-02',
    notes: null,
    attachmentUrl: null,
  },
  {
    id: 'health-record-03',
    petId: 'pet-01',
    type: 'VACCINE',
    title: 'Rabia (Nobivac)',
    visitReason: null,
    dosage: null,
    appliedDate: '2025-12-31',
    nextDueDate: '2026-12-31',
    notes: 'Aplicada sin reacciones adversas.',
    attachmentUrl: null,
  },
];

export const healthRecordMockService = {
  async getAll(petId: string): Promise<HealthRecord[]> {
    await delay(450);
    return mockHealthRecords
      .filter((record) => record.petId === petId)
      .sort((a, b) => b.appliedDate.localeCompare(a.appliedDate));
  },

  async create(
    petId: string,
    { attachment, ...fields }: CreateHealthRecordPayload,
  ): Promise<HealthRecord> {
    await delay(500);
    const record: HealthRecord = {
      ...fields,
      id: `health-record-${Date.now()}`,
      petId,
      attachmentUrl: attachment ? URL.createObjectURL(attachment) : null,
    };
    mockHealthRecords = [record, ...mockHealthRecords];
    return record;
  },

  async update(
    petId: string,
    recordId: string,
    { attachment, removeAttachment, ...fields }: UpdateHealthRecordPayload,
  ): Promise<HealthRecord> {
    await delay(500);
    const existing = mockHealthRecords.find(
      (record) => record.petId === petId && record.id === recordId,
    );
    if (!existing) {
      throw new Error('Registro médico no encontrado');
    }

    const updated: HealthRecord = { ...existing, ...fields };
    if (attachment) updated.attachmentUrl = URL.createObjectURL(attachment);
    else if (removeAttachment) updated.attachmentUrl = null;

    mockHealthRecords = mockHealthRecords.map((record) =>
      record === existing ? updated : record,
    );
    return updated;
  },

  async remove(petId: string, recordId: string): Promise<void> {
    await delay(400);
    mockHealthRecords = mockHealthRecords.filter(
      (record) => record.petId !== petId || record.id !== recordId,
    );
  },

  async getAttachmentUrl(petId: string, recordId: string): Promise<string> {
    await delay(300);
    const record = mockHealthRecords.find(
      (item) => item.petId === petId && item.id === recordId,
    );
    if (!record?.attachmentUrl) {
      throw new Error('Archivo adjunto no encontrado');
    }
    return record.attachmentUrl;
  },
};
