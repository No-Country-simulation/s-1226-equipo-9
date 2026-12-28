import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { HealthRecord } from '@/types/api';
import { getTodayDateOnly } from '@/utils/formatters';
import {
  healthRecordSchema,
  type HealthRecordFormValues,
} from '../schemas/healthRecord.schema';
import type { UpdateHealthRecordPayload } from '../types/healthRecord.types';

const toFormValues = (record: HealthRecord | null): HealthRecordFormValues => ({
  type: record?.type ?? 'VACCINE',
  title: record?.title ?? '',
  visitReason: record?.visitReason ?? '',
  dosage: record?.dosage ?? '',
  appliedDate: record?.appliedDate ?? getTodayDateOnly(),
  nextDueDate: record?.nextDueDate ?? '',
  notes: record?.notes ?? '',
  attachment: null,
  removeAttachment: false,
});

const toPayload = (
  values: HealthRecordFormValues,
): UpdateHealthRecordPayload => ({
  ...values,
  visitReason: values.visitReason || null,
  dosage: values.dosage || null,
  nextDueDate: values.nextDueDate || null,
  notes: values.notes || null,
});

export function useHealthRecordForm(
  record: HealthRecord | null,
  onSubmit: (payload: UpdateHealthRecordPayload) => Promise<void>,
) {
  const form = useForm<HealthRecordFormValues>({
    resolver: zodResolver(healthRecordSchema),
    mode: 'onTouched',
    defaultValues: toFormValues(record),
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(toPayload(values));
    } catch (error) {
      form.setError('root', {
        message:
          error instanceof Error
            ? error.message
            : 'No se pudo guardar el registro médico',
      });
    }
  });

  // Los campos exclusivos de un tipo no deben sobrevivir al cambiar a otro.
  const clearTypeFields = () => {
    form.setValue('visitReason', '');
    form.setValue('dosage', '');
    form.clearErrors(['title', 'visitReason', 'dosage']);
  };

  return { form, submit, clearTypeFields };
}
