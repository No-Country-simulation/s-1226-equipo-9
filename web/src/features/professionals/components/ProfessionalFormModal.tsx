import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown } from "lucide-react";
import type { Professional, ProfessionalPayload } from "@/types/api";
import { Button, Input, Modal } from "@/components/ui";
import { professionalSchema, type ProfessionalFormValues } from "../schemas/professional.schema";
import { PROFESSIONAL_TYPE_LABELS } from "../constants/professional.constants";

interface ProfessionalFormModalProps {
  onClose: () => void;
  onSubmit: (payload: ProfessionalPayload) => Promise<void>;
  professional?: Professional | null;
  isSubmitting?: boolean;
  serverError?: string | null;
}

const emptyValues: ProfessionalFormValues = {
  name: "",
  type: "VETERINARIAN",
  phone: "",
  address: "",
  email: "",
  website: "",
  notes: "",
};

const toFormValues = (professional: Professional): ProfessionalFormValues => ({
  name: professional.name,
  type: professional.type,
  phone: professional.phone,
  address: professional.address,
  email: professional.email ?? "",
  website: professional.website ?? "",
  notes: professional.notes ?? "",
});

const TYPE_OPTIONS: { value: Professional["type"]; label: string }[] = [
  { value: "VETERINARIAN", label: PROFESSIONAL_TYPE_LABELS.VETERINARIAN },
  { value: "CLINIC", label: PROFESSIONAL_TYPE_LABELS.CLINIC },
];

export function ProfessionalFormModal({
  onClose,
  onSubmit,
  professional,
  isSubmitting = false,
  serverError,
}: ProfessionalFormModalProps) {
  const isEditing = Boolean(professional);
  const initialProfessional = professional ?? null;

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfessionalFormValues>({
    resolver: zodResolver(professionalSchema),
    mode: "onBlur",
    defaultValues: initialProfessional
      ? toFormValues(initialProfessional)
      : emptyValues,
  });

  const [showOptional, setShowOptional] = useState(() =>
    Boolean(
      initialProfessional?.email ||
        initialProfessional?.website ||
        initialProfessional?.notes
    )
  );

  const submit = handleSubmit(async (values) => {
    await onSubmit(values);
  });

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={isEditing ? "Editar profesional" : "Agregar profesional"}
      description={
        isEditing
          ? "Actualiza los datos de contacto de este profesional."
          : "Guarda los datos de una veterinaria, clínica o profesional de confianza."
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
          >
            {serverError}
          </div>
        )}

        <Input
          label="Nombre *"
          placeholder="Ej. Clínica Huellitas"
          autoComplete="off"
          error={errors.name?.message}
          {...register("name")}
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="professional-type"
            className="text-sm font-medium text-foreground"
          >
            Tipo *
          </label>
          <div className="grid grid-cols-2 gap-2">
            {TYPE_OPTIONS.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-input px-3 py-2 text-sm text-muted-foreground transition-colors has-checked:border-primary has-checked:bg-primary/10 has-checked:text-primary"
              >
                <input
                  id={
                    option.value === "VETERINARIAN"
                      ? "professional-type"
                      : undefined
                  }
                  type="radio"
                  value={option.value}
                  className="sr-only"
                  {...register("type")}
                />
                {option.label}
              </label>
            ))}
          </div>
          {errors.type && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {errors.type.message}
            </p>
          )}
        </div>

        <Input
          label="Teléfono *"
          type="tel"
          placeholder="Ej. +54 11 5555-1234"
          autoComplete="tel"
          error={errors.phone?.message}
          {...register("phone")}
        />

        <div className="flex flex-col gap-1.5">
          <Input
            label="Dirección *"
            placeholder="Ej. Av. Siempre Viva 123, CABA"
            autoComplete="street-address"
            error={errors.address?.message}
            {...register("address")}
          />
        </div>

        <button
          type="button"
          onClick={() => setShowOptional((prev) => !prev)}
          aria-expanded={showOptional}
          className="flex w-full items-center justify-between rounded-lg bg-muted px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary cursor-pointer"
        >
          Información adicional (opcional)
          <ChevronDown
            className={`h-4 w-4 transition-transform ${showOptional ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>

        {showOptional && (
          <div className="space-y-4 rounded-lg border border-border p-3">
            <Input
              label="Email"
              type="email"
              placeholder="contacto@clinica.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email")}
            />
            <Input
              label="Sitio web"
              type="url"
              placeholder="https://clinica.com"
              autoComplete="url"
              error={errors.website?.message}
              {...register("website")}
            />
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="professional-notes"
                className="text-sm font-medium text-foreground"
              >
                Notas
              </label>
              <textarea
                id="professional-notes"
                rows={3}
                placeholder="Ej. Atiende urgencias, horarios, profesional de referencia…"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register("notes")}
              />
              {errors.notes && (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.notes.message}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            isLoading={isSubmitting}
            disabled={isSubmitting || (!isDirty && !isEditing)}
          >
            {isEditing ? "Guardar cambios" : "Agregar profesional"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
