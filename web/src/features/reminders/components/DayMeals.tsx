import { UtensilsCrossed } from 'lucide-react';
import type { CareEvent } from '@/types/api';
import { formatPortion } from '@/utils/formatters';
import { getNextMealDate, isPastMealToday } from '../utils/careEvents';
import { EventTime } from './EventTime';

interface MealItemProps {
  meal: CareEvent;
  isNext: boolean;
  isPast: boolean;
  isSinglePet: boolean;
}

function MealItem({ meal, isNext, isPast, isSinglePet }: MealItemProps) {
  const food = meal.metadata.foodDescription ?? meal.title;
  const portion = meal.metadata.portionGrams
    ? formatPortion(meal.metadata.portionGrams)
    : null;
  // En el perfil el nombre se repetiría en cada fila: se destaca el alimento.
  const heading = isSinglePet ? food : meal.petName;
  const detail = isSinglePet
    ? portion
    : [food, portion].filter(Boolean).join(' · ');

  return (
    <li
      data-testid="calendar-meal"
      className={`flex items-center gap-4 rounded-xl border px-3 py-2.5 ${
        isNext ? 'border-primary/40 bg-primary-soft' : 'border-border'
      } ${isPast ? 'text-muted-foreground' : ''}`}
    >
      <EventTime
        dueDate={meal.dueDate}
        className={`text-2xl ${isNext ? 'text-accent-foreground' : ''}`}
      />
      <div className="min-w-0 flex-1 wrap-anywhere">
        <p className="leading-snug font-semibold">{heading}</p>
        {detail && <p className="text-sm">{detail}</p>}
      </div>
      {isNext && (
        <span className="shrink-0 rounded-full bg-accent-foreground px-2.5 py-0.5 text-xs font-medium text-white">
          Próxima
        </span>
      )}
    </li>
  );
}

interface DayMealsProps {
  /** Comidas de un mismo día, ordenadas por hora. */
  meals: CareEvent[];
  isSinglePet: boolean;
}

export function DayMeals({ meals, isSinglePet }: DayMealsProps) {
  const nextMealDate = getNextMealDate(meals);

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-semibold">
          <UtensilsCrossed className="size-4 text-primary" aria-hidden="true" />
          Comidas del día
        </h3>
        <span className="text-sm text-muted-foreground">
          {meals.length} {meals.length === 1 ? 'comida' : 'comidas'}
        </span>
      </div>
      <ul className="flex flex-col gap-2">
        {meals.map((meal) => (
          <MealItem
            key={meal.id}
            meal={meal}
            isNext={meal.dueDate === nextMealDate}
            isPast={isPastMealToday(meal)}
            isSinglePet={isSinglePet}
          />
        ))}
      </ul>
    </div>
  );
}
