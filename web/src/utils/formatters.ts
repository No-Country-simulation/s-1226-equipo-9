export function formatPetAge(totalMonths: number): string {
  const safeMonths = Number.isFinite(totalMonths)
    ? Math.max(0, Math.floor(totalMonths))
    : 0;

  if (safeMonths < 12) {
    return `${safeMonths} ${safeMonths === 1 ? "mes" : "meses"}`;
  }

  const years = Math.floor(safeMonths / 12);
  const months = safeMonths % 12;

  const yearText = `${years} ${years === 1 ? "año" : "años"}`;
  if (months === 0) return yearText;

  const monthText = `${months} ${months === 1 ? "mes" : "meses"}`;
  return `${yearText} y ${monthText}`;
}

export function formatPortion(grams: number): string {
  if (grams >= 1000) {
    const kg = Number((grams / 1000).toFixed(2));
    return `${kg} kg`;
  }
  return `${grams} g`;
}

const padTwo = (value: number): string => String(value).padStart(2, "0");

/** Fecha local en el formato de `<input type="date">` (YYYY-MM-DD). */
export function toDateInputValue(date: Date): string {
  return `${date.getFullYear()}-${padTwo(date.getMonth() + 1)}-${padTwo(date.getDate())}`;
}

/** Hora local en el formato de `<input type="time">` (HH:mm). */
export function toTimeInputValue(date: Date): string {
  return `${padTwo(date.getHours())}:${padTwo(date.getMinutes())}`;
}

/** Hora local de 24 h: "16:30". */
export function formatTime(isoDate: string): string {
  return toTimeInputValue(new Date(isoDate));
}

/** Fecha local completa: "Sábado 2 de enero". Agrega el año si no es el actual. */
export function formatLongDate(isoDate: string): string {
  const date = new Date(isoDate);
  const isCurrentYear = date.getFullYear() === new Date().getFullYear();
  const text = new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: isCurrentYear ? undefined : "numeric",
  })
    .format(date)
    .replace(",", "");

  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Partes de la fecha local: "sáb", 2, "ene". El mes suma el año si no es el actual. */
export function formatDayParts(isoDate: string) {
  const date = new Date(isoDate);
  const year = date.getFullYear();
  const month = new Intl.DateTimeFormat("es-MX", { month: "short" }).format(date);

  return {
    weekday: new Intl.DateTimeFormat("es-MX", { weekday: "short" }).format(date),
    day: date.getDate(),
    month: year === new Date().getFullYear() ? month : `${month} ${year}`,
  };
}

/** Distancia en días de calendario: "Hoy", "Mañana", "En 5 días", "Hace 2 días". */
export function formatRelativeDay(isoDate: string): string {
  const date = new Date(isoDate);
  const today = new Date();
  // Se compara en UTC para que un cambio de horario no altere la cuenta.
  const days =
    (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
      Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) /
    86_400_000;

  if (days === 0) return "Hoy";
  if (days === 1) return "Mañana";
  if (days === -1) return "Ayer";
  return days > 0 ? `En ${days} días` : `Hace ${-days} días`;
}

/** Muestra una fecha UTC en la zona horaria local, con hora de 24 h. */
export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  const weekday = new Intl.DateTimeFormat("es-MX", {
    weekday: "short",
  }).format(date);
  const day = new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);

  return `${weekday} ${day} · ${formatTime(isoDate)}`;
}

export function calculateAgeFromBirthDate(birthDateStr: string): {
  years: number;
  months: number;
  totalMonths: number;
} | null {
  if (!birthDateStr) return null;

  const [year, month, day] = birthDateStr.split("-").map(Number);
  if (!year || !month || !day) return null;

  const birthDate = new Date(year, month - 1, day);
  const today = new Date();

  if (birthDate > today) return null;

  let totalMonths =
    (today.getFullYear() - birthDate.getFullYear()) * 12 +
    (today.getMonth() - birthDate.getMonth());

  if (today.getDate() < birthDate.getDate()) {
    totalMonths -= 1;
  }

  const safeTotal = Math.max(0, totalMonths);
  return {
    years: Math.floor(safeTotal / 12),
    months: safeTotal % 12,
    totalMonths: safeTotal,
  };
}

// Las fechas YYYY-MM-DD se interpretan en hora local: new Date("YYYY-MM-DD")
// usa UTC y en América mostraría el día anterior.
function parseDateOnly(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** Formatea una fecha YYYY-MM-DD (ej. "18 nov 2026"). */
export function formatDateOnly(date: string): string {
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parseDateOnly(date));
}

/** Días desde hoy hasta una fecha YYYY-MM-DD; negativo si ya pasó. */
export function getDaysUntil(date: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  // round: un cambio de horario puede hacer que un día dure 23 o 25 horas.
  return Math.round(
    (parseDateOnly(date).getTime() - today.getTime()) / 86_400_000,
  );
}

export function formatDaysUntil(days: number): string {
  if (days < 0) return "Vencida";
  if (days === 0) return "Hoy";
  if (days === 1) return "Mañana";
  return `En ${days} días`;
}

/** Fecha local de hoy como YYYY-MM-DD (toISOString usaría la fecha UTC). */
export function getTodayDateOnly(): string {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}
