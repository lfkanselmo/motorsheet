import type { VehicleType } from "./vehicle";

// Patterns are case-insensitive and validated before uppercasing: toUpperCase()
// turns non-ASCII letters such as "ß" or "ı" into valid ASCII ("SS", "I").
const PLATE_PATTERNS: Record<VehicleType, RegExp> = {
  car: /^[A-Z]{3}\d{3}$/i,
  motorcycle: /^[A-Z]{3}\d{2}[A-Z]$/i,
};

const SEPARATORS = /[\s-]/g;

export function parsePlate(raw: string, type: VehicleType): string | null {
  const compact = raw.replace(SEPARATORS, "");
  return PLATE_PATTERNS[type].test(compact) ? compact.toUpperCase() : null;
}
