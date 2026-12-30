import { useState } from 'react';
import { getMonthStart, getMonthWeeks, getToday } from '@/utils/calendar';
import { groupEventsByDay } from '../utils/careEvents';
import { useCalendarEvents } from './useCareEvents';

export function useCareCalendar() {
  const [today] = useState(getToday);
  // El mes visible siempre es el del día elegido.
  const [selectedDay, setSelectedDay] = useState(today);

  const weeks = getMonthWeeks(selectedDay);
  const { data, isPending, error, refetch } = useCalendarEvents(
    weeks[0][0],
    weeks[weeks.length - 1][6],
  );
  const eventsByDay = groupEventsByDay(data ?? []);

  const moveMonth = (amount: number) => () => {
    const start = getMonthStart(selectedDay, amount);
    setSelectedDay(start === getMonthStart(today) ? today : start);
  };

  return {
    today,
    weeks,
    selectedDay,
    selectDay: setSelectedDay,
    goToPreviousMonth: moveMonth(-1),
    goToNextMonth: moveMonth(1),
    goToToday: () => setSelectedDay(today),
    eventsByDay,
    selectedEvents: eventsByDay.get(selectedDay) ?? [],
    isPending,
    error: data ? null : error,
    refetch,
  };
}
