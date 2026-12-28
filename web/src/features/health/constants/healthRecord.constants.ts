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

export const HEALTH_RECORD_FILTERS: {
  label: string;
  type?: HealthRecordType;
}[] = [
  { label: 'Todos' },
  { label: 'Vacunas', type: 'VACCINE' },
  { label: 'Desparasitaciones', type: 'DEWORMING' },
  { label: 'Visitas veterinarias', type: 'VET_VISIT' },
];

interface HealthRecordFormCopy {
  title: string;
  titlePlaceholder: string;
  appliedDate: string;
  appliedDateHelp: string;
  nextDueDate: string;
}

export const HEALTH_RECORD_FORM_COPY: Record<
  HealthRecordType,
  HealthRecordFormCopy
> = {
  VACCINE: {
    title: 'Nombre de la vacuna *',
    titlePlaceholder: 'Ej. Rabia (Nobivac)',
    appliedDate: 'Fecha de aplicación *',
    appliedDateHelp:
      'Día en que se aplicó. Para una dosis futura, usa «Próximo refuerzo».',
    nextDueDate: 'Próximo refuerzo (opcional)',
  },
  DEWORMING: {
    title: 'Producto *',
    titlePlaceholder: 'Ej. Drontal Plus',
    appliedDate: 'Fecha de aplicación *',
    appliedDateHelp:
      'Día en que se aplicó. Para una dosis futura, usa «Próxima dosis».',
    nextDueDate: 'Próxima dosis (opcional)',
  },
  VET_VISIT: {
    title: 'Título de la visita *',
    titlePlaceholder: 'Ej. Revisión anual',
    appliedDate: 'Fecha de la visita *',
    appliedDateHelp:
      'Día en que se realizó. Para una visita futura, usa «Próximo control».',
    nextDueDate: 'Próximo control (opcional)',
  },
};

export const ATTACHMENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
export const ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024;
