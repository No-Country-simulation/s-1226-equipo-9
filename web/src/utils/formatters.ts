export function formatPetAge(totalMonths: number): string {
  const safeMonths = Number.isFinite(totalMonths)
    ? Math.max(0, Math.floor(totalMonths))
    : 0;

  if (safeMonths < 12) {
    return `${safeMonths} ${safeMonths === 1 ? "mes" : "meses"}`;
  }

  const years = Math.floor(safeMonths / 12);
  const months = safeMonths % 12;

  const yearText = `${years} ${years === 1 ? 'año' : 'años'}`;
  if (months === 0) return yearText;

  const monthText = `${months} ${months === 1 ? 'mes' : 'meses'}`;
  return `${yearText} y ${monthText}`;
}

export function formatPortion(grams: number): string {
  if (grams >= 1000) {
    const kg = Number((grams / 1000).toFixed(2));
    return `${kg} kg`;
  }
  return `${grams} g`;
}
