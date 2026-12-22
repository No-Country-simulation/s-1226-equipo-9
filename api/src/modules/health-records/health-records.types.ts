import type { HealthRecordType, VisitReason } from './health-records.validator.js';

export interface HealthRecord {
  id: string;
  petId: string;
  type: HealthRecordType;
  title: string;
  visitReason: VisitReason | null;
  dosage: string | null;
  appliedDate: string;       
  nextDueDate: string | null; 
  notes: string | null;
  attachmentUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

const toDateOnly = (date: Date): string => date.toISOString().slice(0, 10);

export const toHealthRecordDTO = (record: {
  id: string;
  petId: string;
  type: HealthRecordType;
  title: string;
  visitReason: VisitReason | null;
  dosage: string | null;
  appliedDate: Date;
  nextDueDate: Date | null;
  notes: string | null;
  attachmentUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}): HealthRecord => ({
  id: record.id,
  petId: record.petId,
  type: record.type,
  title: record.title,
  visitReason: record.visitReason,
  dosage: record.dosage,
  appliedDate: toDateOnly(record.appliedDate),
  nextDueDate: record.nextDueDate ? toDateOnly(record.nextDueDate) : null,
  notes: record.notes,
  attachmentUrl: record.attachmentUrl,
  createdAt: record.createdAt.toISOString(),
  updatedAt: record.updatedAt.toISOString(),
});