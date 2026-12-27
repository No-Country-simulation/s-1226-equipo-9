import { Globe, MapPin, Smartphone, Trash2 } from "lucide-react";
import type { Professional } from "@/types/api";
import {
  PROFESSIONAL_TYPE_LABELS,
  PROFESSIONAL_TYPE_STYLES,
} from "../constants/professional.constants";
import { ProfessionalTypeIcon } from "./ProfessionalTypeIcon";

interface ProfessionalCardProps {
  professional: Professional;
  onEdit: (professional: Professional) => void;
  onDelete: (professional: Professional) => void;
}

const ACTION_BASE =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 sm:px-4";

export function ProfessionalCard({
  professional,
  onEdit,
  onDelete,
}: ProfessionalCardProps) {
  const styles = PROFESSIONAL_TYPE_STYLES[professional.type];
  const phoneHref = `tel:${professional.phone.replace(/[^+\d]/g, "")}`;

  return (
    <article
      data-testid="professional-card"
      className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <ProfessionalTypeIcon type={professional.type} />

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-foreground">
            {professional.name}
          </h3>
          <span
            className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles.tag}`}
          >
            {PROFESSIONAL_TYPE_LABELS[professional.type]}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(professional)}
            className={`${ACTION_BASE} ${styles.action}`}
          >
            Editar
          </button>
          <button
            type="button"
            onClick={() => onDelete(professional)}
            aria-label={`Eliminar ${professional.name}`}
            className={`${ACTION_BASE} bg-brand-pending-soft text-destructive hover:bg-destructive/15`}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Eliminar</span>
          </button>
        </div>
      </div>

      <ul className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
        <li>
          <a
            href={phoneHref}
            data-testid="professional-phone-link"
            className="flex items-center gap-2.5 rounded-md text-foreground transition-colors hover:text-brand-green-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Smartphone
              className={`h-4 w-4 shrink-0 ${styles.iconColor}`}
              aria-hidden="true"
            />
            <span className="truncate">{professional.phone}</span>
          </a>
        </li>
        <li className="flex items-start gap-2.5 text-foreground">
          <MapPin
            className={`mt-0.5 h-4 w-4 shrink-0 ${styles.iconColor}`}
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
              className="flex items-center gap-2.5 rounded-md text-muted-foreground transition-colors hover:text-brand-green-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Globe
                className={`h-4 w-4 shrink-0 ${styles.iconColor}`}
                aria-hidden="true"
              />
              <span className="truncate">{professional.website}</span>
            </a>
          </li>
        )}
      </ul>
    </article>
  );
}
