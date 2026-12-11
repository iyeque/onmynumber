export function normalizePhone(phone: string): string {
  return phone
    .replace(/\s+/g, '')
    .replace(/-/g, '')
    .replace(/\(/g, '')
    .replace(/\)/g, '')
    .replace(/^\+971/, '')
    .replace(/^971/, '')
    .replace(/^0/, '');
}

export function formatPhone(phone: string): string {
  const normalized = normalizePhone(phone);
  if (normalized.startsWith('5') || normalized.startsWith('2') || normalized.startsWith('3') || normalized.startsWith('4')) {
    // Mobile or landline
    return `+971 ${normalized.slice(0, 2)} ${normalized.slice(2, 5)} ${normalized.slice(5)}`;
  }
  return `+971 ${normalized}`;
}

export function normalizeBuildingNumber(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, '');
}

/**
 * Next.js returns dynamic route segments percent-encoded (e.g. "TOWER%203").
 * Decode them safely, falling back to the raw value for malformed input.
 */
export function safeDecodeURIComponent(input: string): string {
  try {
    return decodeURIComponent(input);
  } catch {
    return input;
  }
}

/**
 * Build every plausible stored form of a building number so lookups match
 * whether the value is stored as "TOWER 3", "TOWER3", "tower 3", etc.
 */
export function buildingNumberVariants(input: string): string[] {
  const decoded = safeDecodeURIComponent(input).trim();
  const upper = decoded.toUpperCase();
  const compact = upper.replace(/\s+/g, '');
  const spaced = compact.replace(/^([A-Za-z]+)(\d+)$/, '$1 $2');
  return Array.from(new Set([decoded, upper, compact, spaced])).filter(Boolean);
}

export function normalizeSearchInput(input: string): string {
  return input.trim().replace(/\s+/g, '');
}

export function formatRent(rent: number): { yearly: string; monthly: string } {
  return {
    yearly: new Intl.NumberFormat('en-AE', { style: 'currency', currency: 'AED', maximumFractionDigits: 0 }).format(rent),
    monthly: new Intl.NumberFormat('en-AE', { style: 'currency', currency: 'AED', maximumFractionDigits: 0 }).format(Math.round(rent / 12)),
  };
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-AE', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function timeAgo(dateString: string): string {
  const now = new Date();
  const then = new Date(dateString);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateString);
}

export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lng2 - lng1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // meters
}