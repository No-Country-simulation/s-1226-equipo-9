export function formatPetAge(totalMonths: number): string {
  if (totalMonths < 12) {
    return `${totalMonths} ${totalMonths === 1 ? 'mes' : 'meses'}`;
  }

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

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
