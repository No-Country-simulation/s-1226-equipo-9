import type { Professional } from "@/types/api";
import { Button, Modal } from "@/components/ui";
import { ProfessionalTypeIcon } from "./ProfessionalTypeIcon";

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
      title={
        professional
          ? `¿Eliminar ${professional.name}?`
          : "Eliminar profesional"
      }
      isHeaderHidden
    >
      <div
        data-testid="delete-professional-dialog"
        className="flex flex-col items-center text-center"
      >
        {professional && (
          <ProfessionalTypeIcon
            type={professional.type}
            className="h-16 w-16"
            iconClassName="h-7 w-7"
          />
        )}

        <p className="mt-4 text-lg font-semibold text-foreground">
          ¿Eliminar {professional?.name}?
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Dejarás de ver a este profesional en tu lista. Los turnos y registros
          que creaste se mantendrán en tu historial.
        </p>

        {serverError && (
          <div
            role="alert"
            className="mt-4 w-full rounded-lg border border-destructive/30 bg-brand-pending-soft px-3.5 py-2.5 text-xs font-medium text-destructive"
          >
            {serverError}
          </div>
        )}

        <div className="mt-6 flex w-full items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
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
            className="text-white"
          >
            Sí, eliminar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
