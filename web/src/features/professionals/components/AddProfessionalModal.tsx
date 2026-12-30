import type { Professional, ProfessionalPayload } from "@/types/api";
import { useToastStore } from "@/store/toastStore";
import { PROFESSIONALS_PALETTE_VARS } from "../constants/professional.constants";
import { useCreateProfessional } from "../hooks/useProfessionals";
import { ProfessionalFormModal } from "./ProfessionalFormModal";

interface AddProfessionalModalProps {
  onClose: () => void;
  onAdded: (professional: Professional) => void;
}

/** Alta de un profesional desde otra sección, por ejemplo al crear un turno. */
export function AddProfessionalModal({
  onClose,
  onAdded,
}: AddProfessionalModalProps) {
  const showToast = useToastStore((state) => state.showToast);
  const { mutateAsync, isPending, error } = useCreateProfessional();

  const handleSubmit = async (payload: ProfessionalPayload) => {
    try {
      const professional = await mutateAsync(payload);
      showToast("Profesional guardado");
      onAdded(professional);
    } catch {
      // El formulario muestra el error de la mutación y conserva los datos.
    }
  };

  return (
    <div style={PROFESSIONALS_PALETTE_VARS}>
      <ProfessionalFormModal
        onClose={() => !isPending && onClose()}
        onSubmit={handleSubmit}
        isSubmitting={isPending}
        serverError={error?.message}
      />
    </div>
  );
}
