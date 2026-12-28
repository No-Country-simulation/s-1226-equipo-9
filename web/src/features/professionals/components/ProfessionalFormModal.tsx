import { useState } from "react";
import {
  useForm,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, ChevronDown, Stethoscope } from "lucide-react";
import type { Professional, ProfessionalPayload } from "@/types/api";
import { Button, Input, Modal } from "@/components/ui";
import {
  professionalSchema,
  type ProfessionalFormValues,
} from "../schemas/professional.schema";
import { PROFESSIONAL_TYPE_LABELS } from "../constants/professional.constants";

interface ProfessionalFormModalProps {
  onClose: () => void;
  onSubmit: (payload: ProfessionalPayload) => Promise<void>;
  professional?: Professional | null;
  isSubmitting?: boolean;
  serverError?: string | null;
}

interface FormFieldsProps {
  register: UseFormRegister<ProfessionalFormValues>;
  errors: FieldErrors<ProfessionalFormValues>;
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

const TYPE_OPTIONS: {
  value: ProfessionalFormValues["type"];
  label: string;
  icon: typeof Building2;
}[] = [
  {
    value: "VETERINARIAN",
    label: PROFESSIONAL_TYPE_LABELS.VETERINARIAN,
    icon: Stethoscope,
  },
  {
    value: "CLINIC",
    label: PROFESSIONAL_TYPE_LABELS.CLINIC,
    icon: Building2,
  },
];

function TypeSelector({ register, errors }: FormFieldsProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor="professional-type"
        className="text-sm font-medium text-foreground"
      >
        Tipo *
      </label>
      <div className="grid grid-cols-2 gap-3">
        {TYPE_OPTIONS.map(({ value, label, icon: Icon }, index) => (
          <label
            key={value}
            className="flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border px-3 py-3 text-sm text-muted-foreground transition-colors has-checked:border-brand-green-dark has-checked:bg-brand-green-light has-checked:font-semibold has-checked:text-brand-green-dark focus-within:ring-2 focus-within:ring-ring"
          >
            <input
              id={index === 0 ? "professional-type" : undefined}
              type="radio"
              value={value}
              className="sr-only"
              {...register("type")}
            />
            <Icon className="h-5 w-5" aria-hidden="true" />
            {label}
          </label>
        ))}
      </div>
      {errors.type && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {errors.type.message}
        </p>
      )}
    </div>
  );
}

function ContactFields({ register, errors }: FormFieldsProps) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Nombre *"
          placeholder="Ej. Clínica Huellitas"
          autoComplete="off"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          label="Teléfono *"
          type="tel"
          placeholder="Ej. +54 11 5555-1234"
          autoComplete="tel"
          error={errors.phone?.message}
          {...register("phone")}
        />
      </div>
      <Input
        label="Dirección *"
        placeholder="Ej. Av. Siempre Viva 123, CABA"
        autoComplete="street-address"
        error={errors.address?.message}
        {...register("address")}
      />
    </>
  );
}

function OptionalFields({ register, errors }: FormFieldsProps) {
  return (
    <div className="space-y-4 rounded-xl border border-border p-4">
      <Input
        label="Email (opcional)"
        type="email"
        placeholder="contacto@clinica.com"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <Input
        label="Sitio web (opcional)"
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
          Notas (opcional)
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
  );
}

export function ProfessionalFormModal({
  onClose,
  onSubmit,
  professional,
  isSubmitting = false,
  serverError,
}: ProfessionalFormModalProps) {
  const isEditing = Boolean(professional);
  const [showOptional, setShowOptional] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfessionalFormValues>({
    resolver: zodResolver(professionalSchema),
    mode: "onBlur",
    defaultValues: professional ? toFormValues(professional) : emptyValues,
  });

  const submit = handleSubmit(async (values) => {
    // El backend rechaza strings vacíos en los opcionales: se envían como null.
    await onSubmit({
      ...values,
      email: values.email || null,
      website: values.website || null,
      notes: values.notes || null,
    });
  });

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={isEditing ? "Editar profesional" : "Agregar profesional"}
      isFullscreenOnMobile
    >
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-brand-pending-soft px-3.5 py-2.5 text-xs font-medium text-destructive"
          >
            {serverError}
          </div>
        )}

        <TypeSelector register={register} errors={errors} />
        <ContactFields register={register} errors={errors} />

        <button
          type="button"
          onClick={() => setShowOptional((visible) => !visible)}
          aria-expanded={showOptional}
          className="flex w-full cursor-pointer items-center justify-between rounded-xl bg-brand-grey-light px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:brightness-95"
        >
          Información adicional (opcional)
          <ChevronDown
            className={`h-4 w-4 transition-transform ${showOptional ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>

        {showOptional && <OptionalFields register={register} errors={errors} />}

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            isLoading={isSubmitting}
            disabled={isSubmitting || (!isDirty && !isEditing)}
            className="w-full sm:w-auto"
          >
            {isEditing ? "Guardar cambios" : "Guardar profesional"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
