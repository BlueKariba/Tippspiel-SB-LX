export function normalizeName(name: string) {
  return name
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function formatDisplayName(name: string) {
  return name.trim().replace(/\s+/g, ' ');
}
