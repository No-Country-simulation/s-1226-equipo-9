import { useState } from 'react';
import { CalendarDays, HeartPulse, UtensilsCrossed } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { HealthRecordsSection } from '@/features/health/components/HealthRecordsSection';
import { NutritionSection } from '@/features/nutrition/components/NutritionSection';

export type PetDetailTabKey = 'salud' | 'nutricion' | 'calendario';

interface PetDetailTabsProps {
  petId: string;
  petName: string;
}

const TABS = [
  {
    key: 'salud' as const,
    label: 'Salud',
    icon: HeartPulse,
  },
  {
    key: 'nutricion' as const,
    label: 'Nutrición',
    icon: UtensilsCrossed,
  },
  {
    key: 'calendario' as const,
    label: 'Calendario',
    icon: CalendarDays,
    title: 'Calendario y recordatorios',
    getDescription: (name: string) =>
      `Aquí se mostrarán los próximos refuerzos y citas programadas para ${name}.`,
  },
];

export function PetDetailTabs({ petId, petName }: PetDetailTabsProps) {
  const [activeTab, setActiveTab] = useState<PetDetailTabKey>('salud');
  const current = TABS.find((t) => t.key === activeTab) ?? TABS[0];
  const CurrentIcon = current.icon;

  return (
    <div className="flex flex-col gap-4">
      <div
        role="tablist"
        aria-label={`Secciones de ${petName}`}
        className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1"
      >
        {TABS.map(({ key, label, icon: Icon }) => {
          const isSelected = activeTab === key;
          return (
            <button
              key={key}
              id={`pet-tab-${key}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              aria-controls={`pet-panel-${key}`}
              data-testid={`pet-tab-${key}`}
              onClick={() => setActiveTab(key)}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-card text-primary shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      <div
        id={`pet-panel-${current.key}`}
        role="tabpanel"
        aria-labelledby={`pet-tab-${current.key}`}
        data-testid={`pet-panel-${current.key}`}
      >
        {current.key === 'salud' && (
          <HealthRecordsSection petId={petId} petName={petName} />
        )}
        {current.key === 'nutricion' && (
          <NutritionSection petId={petId} petName={petName} />
        )}
        {current.key === 'calendario' && (
          <EmptyState
            icon={<CurrentIcon className="size-8" />}
            title={current.title}
            description={current.getDescription(petName)}
          />
        )}
      </div>
    </div>
  );
}
