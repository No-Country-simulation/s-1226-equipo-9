import { Building2, Globe, MapPin, Pencil, Phone, Stethoscope, Trash2 } from "lucide-react";
import type { Professional } from "@/types/api";
import { Badge, Button } from "@/components/ui";
import { PROFESSIONAL_TYPE_LABELS } from "../constants/professional.constants";

interface ProfessionalCardProps {
  professional: Professional;
  onEdit: (professional: Professional) => void;
  onDelete: (professional: Professional) => void;
}

export function ProfessionalCard({
  professional,
  onEdit,
  onDelete,
}: ProfessionalCardProps) {
  const isClinic = professional.type === "CLINIC";
  const Icon = isClinic ? Building2 : Stethoscope;

  const phoneHref = `tel:${professional.phone.replace(/[^+\d]/g, "")}`;

  return (
    <article
      data-testid="professional-card"
      className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-start gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-foreground">
            {professional.name}
          </h3>
          <Badge variant={isClinic ? "primary" : "default"} className="mt-1">
            {PROFESSIONAL_TYPE_LABELS[professional.type]}
          </Badge>
        </div>
      </div>

      <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
        <li>
          <a
            href={phoneHref}
            data-testid="professional-phone-link"
            className="flex items-center gap-2 rounded-md transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="truncate">{professional.phone}</span>
          </a>
        </li>
        <li className="flex items-start gap-2">
          <MapPin
            className="mt-0.5 h-4 w-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span className="break-words">{professional.address}</span>
        </li>
        {professional.website && (
          <li>
            <a
              href={professional.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-md transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Globe
                className="h-4 w-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="truncate">{professional.website}</span>
            </a>
          </li>
        )}
      </ul>

      <div className="mt-5 flex gap-2 border-t border-border pt-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => onEdit(professional)}
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          Editar
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onDelete(professional)}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Eliminar
        </Button>
      </div>
    </article>
  );
}
