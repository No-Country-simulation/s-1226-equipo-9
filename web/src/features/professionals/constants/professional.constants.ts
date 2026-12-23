import type { CSSProperties } from "react";
import type { ProfessionalType } from "@/types/api";

export const PROFESSIONAL_TYPE_LABELS: Record<ProfessionalType, string> = {
  VETERINARIAN: "Veterinario",
  CLINIC: "Clínica",
};

interface ProfessionalTypeStyle {
  iconBackground: string;
  iconColor: string;
  tag: string;
  action: string;
}

export const PROFESSIONAL_TYPE_STYLES: Record<
  ProfessionalType,
  ProfessionalTypeStyle
> = {
  VETERINARIAN: {
    iconBackground: "bg-brand-visit",
    iconColor: "text-brand-visit-foreground",
    tag: "bg-brand-visit text-brand-visit-foreground",
    action:
      "bg-brand-visit text-brand-visit-foreground hover:bg-brand-visit-foreground/15",
  },
  CLINIC: {
    iconBackground: "bg-brand-green-light",
    iconColor: "text-brand-green-dark",
    tag: "bg-brand-green-light text-brand-green-dark",
    action:
      "bg-brand-green-light text-brand-green-dark hover:bg-brand-mint",
  },
};

export const PROFESSIONALS_PALETTE_VARS = {
  "--color-primary": "#0D7B4C",
  "--color-destructive": "#B5473B",
  "--color-ring": "#0B6B60",
} as CSSProperties;
