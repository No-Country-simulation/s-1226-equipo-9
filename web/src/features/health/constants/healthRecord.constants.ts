import { Pill, Stethoscope, Syringe, type LucideIcon } from 'lucide-react';
import type { HealthRecordType, VisitReason } from '@/types/api';

export const HEALTH_RECORD_TYPE_LABELS: Record<HealthRecordType, string> = {
  VACCINE: 'Vacuna',
  DEWORMING: 'Desparasitación',
  VET_VISIT: 'Visita veterinaria',
};

export const HEALTH_RECORD_TYPE_ICONS: Record<HealthRecordType, LucideIcon> = {
  VACCINE: Syringe,
  DEWORMING: Pill,
  VET_VISIT: Stethoscope,
};

export const VISIT_REASON_LABELS: Record<VisitReason, string> = {
  GENERAL: 'Consulta general',
  FOLLOW_UP: 'Seguimiento',
  SURGERY: 'Cirugía',
  URGENCY: 'Urgencia',
};
