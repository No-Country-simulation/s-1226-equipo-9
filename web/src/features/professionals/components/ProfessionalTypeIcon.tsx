import { Building2, Stethoscope } from "lucide-react";
import type { ProfessionalType } from "@/types/api";
import { PROFESSIONAL_TYPE_STYLES } from "../constants/professional.constants";

const TYPE_ICONS: Record<ProfessionalType, typeof Building2> = {
  VETERINARIAN: Stethoscope,
  CLINIC: Building2,
};

interface ProfessionalTypeIconProps {
  type: ProfessionalType;
  className?: string;
  iconClassName?: string;
}

export function ProfessionalTypeIcon({
  type,
  className = "h-12 w-12",
  iconClassName = "h-5 w-5",
}: ProfessionalTypeIconProps) {
  const Icon = TYPE_ICONS[type];
  const styles = PROFESSIONAL_TYPE_STYLES[type];

  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full ${styles.iconBackground} ${className}`}
      aria-hidden="true"
    >
      <Icon className={`${styles.iconColor} ${iconClassName}`} />
    </span>
  );
}
