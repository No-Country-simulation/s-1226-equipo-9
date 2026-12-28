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
  const time = new Intl.DateTimeFormat("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);

  return `${weekday} ${day} · ${time}`;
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