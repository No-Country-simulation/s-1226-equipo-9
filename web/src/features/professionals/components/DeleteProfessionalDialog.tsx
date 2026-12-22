import type { Professional } from "@/types/api";
import { Button, Modal } from "@/components/ui";

interface DeleteProfessionalDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  professional: Professional | null;
  isDeleting?: boolean;
  serverError?: string | null;
}

export function DeleteProfessionalDialog({
  isOpen,
  onClose,
  onConfirm,
  professional,
  isDeleting = false,
  serverError,
}: DeleteProfessionalDialogProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="¿Eliminar este profesional?"
      description="Esta acción quitará al profesional de tu agenda."
    >
      <div className="space-y-4">
        {professional && (
          <div className="rounded-lg border border-border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground">
            <p className="font-semibold">{professional.name}</p>
            <p className="text-xs text-muted-foreground">
              {professional.phone} · {professional.address}
            </p>
          </div>
        )}

        <p className="text-sm text-muted-foreground">
          El profesional se quitará de tu agenda, pero los turnos y registros
          médicos existentes no se eliminarán.
        </p>

        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
          >
            {serverError}
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={onConfirm}
            isLoading={isDeleting}
            disabled={isDeleting}
          >
            Eliminar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
