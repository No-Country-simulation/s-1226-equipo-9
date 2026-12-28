import type { HealthRecordType } from '@/types/api';
import { HEALTH_RECORD_FILTERS } from '../constants/healthRecord.constants';

interface HealthRecordFiltersProps {
  value?: HealthRecordType;
  onChange: (type?: HealthRecordType) => void;
}

export function HealthRecordFilters({
  value,
  onChange,
}: HealthRecordFiltersProps) {
  return (
    <div
      role="group"
      aria-label="Filtrar por tipo de registro"
      className="flex flex-wrap gap-2"
    >
      {HEALTH_RECORD_FILTERS.map(({ label, type }) => {
        const isSelected = value === type;
        return (
          <button
            key={label}
            type="button"
            aria-pressed={isSelected}
            data-testid={`health-filter-${type ?? 'ALL'}`}
            onClick={() => onChange(type)}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isSelected
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
