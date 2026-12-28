import type { HealthRecord } from '@/types/api';

export interface CreateHealthRecordPayload
  extends Pick<HealthRecord, 'type' | 'title' | 'appliedDate'> {
  /** Obligatorio solo para VET_VISIT; null en el resto. */
  visitReason: NonNullable<HealthRecord['visitReason']> | null;
  /** Solo para DEWORMING; null en el resto. */
  dosage: string | null;
  nextDueDate: string | null;
  notes: string | null;
  /** PDF, JPG o PNG de hasta 10 MB. */
  attachment: File | null;
}

export interface UpdateHealthRecordPayload extends CreateHealthRecordPayload {
  /** Quita el adjunto actual. Se ignora si se envía uno nuevo en attachment. */
  removeAttachment: boolean;
}
