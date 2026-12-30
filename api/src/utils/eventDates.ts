export const MS_PER_DAY = 86_400_000;

const createFormatter = (timeZone: string) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

const getWallDateTime = (
  date: Date,
  formatter: Intl.DateTimeFormat
): string => {
  const parts = Object.fromEntries(
    formatter
      .formatToParts(date)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value])
  );

  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}`;
};

export const getLocalDateKey = (date: Date, timeZone: string): string =>
  getWallDateTime(date, createFormatter(timeZone)).slice(0, 10);

export const addCalendarDays = (dateKey: string, days: number): string =>
  new Date(Date.parse(dateKey) + days * MS_PER_DAY).toISOString().slice(0, 10);

export const localDateTimeToUtc = (
  dateKey: string,
  time: string,
  timeZone: string
): Date => {
  const formatter = createFormatter(timeZone);
  const target = Date.parse(`${dateKey}T${time}:00.000Z`);

  const getWallTime = (instant: number): number =>
    Date.parse(`${getWallDateTime(new Date(instant), formatter)}.000Z`);

  const offsets = [-MS_PER_DAY, 0, MS_PER_DAY].map((delta) => {
    const instant = target + delta;
    return getWallTime(instant) - instant;
  });

  const candidates = [...new Set(offsets.map((offset) => target - offset))].map(
    (instant) => ({
      instant,
      wall: getWallTime(instant),
    })
  );

  const selected = candidates
    .filter((candidate) => candidate.wall >= target)
    .sort((a, b) => a.wall - b.wall || a.instant - b.instant)[0];

  return new Date(selected?.instant ?? candidates[0].instant);
};
