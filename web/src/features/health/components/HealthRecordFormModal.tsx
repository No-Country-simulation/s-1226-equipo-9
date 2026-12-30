import { FormProvider, useWatch } from 'react-hook-form';
import type { HealthRecord } from '@/types/api';
import { Button, Modal } from '@/components/ui';
import { useHealthRecordForm } from '../hooks/useHealthRecordForm';
import type { UpdateHealthRecordPayload } from '../types/healthRecord.types';
import { AttachmentField } from './AttachmentField';
import { HealthRecordFormFields } from './HealthRecordFormFields';

interface HealthRecordFormModalProps {
  petName: string;
  record: HealthRecord | null;
  onClose: () => void;
  onSubmit: (payload: UpdateHealthRecordPayload) => Promise<void>;
}

export function HealthRecordFormModal({
  petName,
  record,
  onClose,
  onSubmit,
}: HealthRecordFormModalProps) {
  const { form, submit, clearTypeFields } = useHealthRecordForm(
    record,
    onSubmit,
  );
  const { errors, isSubmitting } = form.formState;
  const [attachment, removeAttachment] = useWatch({
    control: form.control,
    name: ['attachment', 'removeAttachment'],
  });

  const setAttachment = (file: File | null) =>
    form.setValue('attachment', file, { shouldValidate: true });

  const handleRemoveAttachment = () => {
    // Primero se descarta el archivo nuevo; si no hay, se quita el guardado.
    if (attachment) setAttachment(null);
    else form.setValue('removeAttachment', true);
  };

  return (
    <Modal
      isOpen
      onClose={() => !isSubmitting && onClose()}
      title={record ? 'Editar registro médico' : 'Nuevo registro médico'}
      description={`Historial de salud de ${petName}`}
      isFullscreenOnMobile
    >
      <FormProvider {...form}>
        <form
          onSubmit={submit}
          noValidate
          data-testid="health-record-form"
          className="flex flex-col gap-4"
        >
          <HealthRecordFormFields onTypeChange={clearTypeFields} />

          <AttachmentField
            file={attachment}
            hasCurrent={Boolean(record?.attachmentUrl) && !removeAttachment}
            error={errors.attachment?.message}
            disabled={isSubmitting}
            onSelect={setAttachment}
            onRemove={handleRemoveAttachment}
          />

          {errors.root && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
            >
              {errors.root.message}
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {record ? 'Guardar cambios' : 'Guardar registro'}
            </Button>
          </div>
        </form>
      </FormProvider>
    </Modal>
  );
}
