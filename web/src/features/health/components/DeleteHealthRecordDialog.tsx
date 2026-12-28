import type { HealthRecord } from '@/types/api';
import { Button, Modal } from '@/components/ui';

interface DeleteHealthRecordDialogProps {
  record: HealthRecord;
  isDeleting: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteHealthRecordDialog({
  record,
  isDeleting,
  error,
  onClose,
  onConfirm,
}: DeleteHealthRecordDialogProps) {
  return (
    <Modal
      isOpen
      onClose={() => !isDeleting && onClose()}
      title="¿Eliminar registro médico?"
    >
      <div data-testid="delete-health-record-dialog">
        <p className="text-sm text-muted-foreground wrap-anywhere">
          Se eliminará <strong>{record.title}</strong>
          {record.attachmentUrl && ' junto con su archivo adjunto'}. Esta acción
          no se puede deshacer.
        </p>

        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-destructive">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={isDeleting}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            onClick={onConfirm}
            isLoading={isDeleting}
            className="text-white"
          >
            Sí, eliminar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
