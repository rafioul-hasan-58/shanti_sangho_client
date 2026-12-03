export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface LocationSearchResult extends GeoPoint {
  label: string;
}

export const DEFAULT_MAP_CENTER: GeoPoint = {
  lat: 23.8103,
  lng: 90.4125,
};

export function parseCoordinate(val: unknown): number | null {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string" && val.trim() !== "") {
    const parsed = Number(val);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function hasCoordinates(
  lat?: number | null,
  lng?: number | null
): lat is number {
  return (
    typeof lat === "number" &&
    Number.isFinite(lat) &&
    typeof lng === "number" &&
    Number.isFinite(lng)
  );
}

export function formatCoordinates(lat: number, lng: number): string {
  return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
}

/**
 * Search places via free OpenStreetMap Nominatim API.
 */
export async function searchLocationByName(
  query: string
): Promise<LocationSearchResult[]> {
  const q = query.trim();
  if (!q) return [];

  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) return [];

  const rows = (await res.json()) as Array<{
    display_name?: string;
    lat?: string;
    lon?: string;
  }>;

  return rows
    .map((row) => ({
      label: row.display_name || q,
      lat: Number(row.lat),
      lng: Number(row.lon),
    }))
    .filter((item) => Number.isFinite(item.lat) && Number.isFinite(item.lng));
}

/**
 * Resolve a concise city/area label from coordinates via OpenStreetMap Nominatim.
 */
export async function reverseGeocodeLocation(
  lat: number,
  lng: number
): Promise<string | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=10`;
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      name?: string;
      address?: Record<string, string | undefined>;
      display_name?: string;
    };

    const addr = data.address;
    if (addr) {
      const parts = [
        addr.village || addr.town || addr.suburb || addr.city || addr.state_district,
        addr.country,
      ].filter(Boolean);
      if (parts.length > 0) return parts.join(", ");
    }

    return data.name || data.display_name?.split(",").slice(0, 2).join(",") || null;
  } catch {
    return null;
  }
}
