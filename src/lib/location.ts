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
 * Resolve a concise local area label (e.g. "Manona, Sreepur, Gazipur") from coordinates
 * via OpenStreetMap Nominatim.
 */
export async function reverseGeocodeLocation(
  lat: number,
  lng: number
): Promise<string | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=14&accept-language=en`;
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      name?: string;
      address?: Record<string, string | undefined>;
      display_name?: string;
    };

    const addr = data.address;
    if (addr) {
      const cleanPart = (val?: string) =>
        val
          ?.replace(/\s+(Upazila|District|Division|Sadar)$/i, "")
          .trim();

      const candidates = [
        cleanPart(addr.village || addr.hamlet || addr.neighbourhood || addr.suburb || addr.quarter || data.name),
        cleanPart(addr.town || addr.municipality || addr.county || addr.city_district || addr.city),
        cleanPart(addr.state_district || addr.state || addr.country),
      ].filter((p): p is string => Boolean(p));

      const unique: string[] = [];
      for (const part of candidates) {
        if (!unique.some((u) => u.toLowerCase() === part.toLowerCase())) {
          unique.push(part);
        }
      }

      if (unique.length > 0) return unique.slice(0, 3).join(", ");
    }

    return data.name || data.display_name?.split(",").slice(0, 3).join(",").trim() || null;
  } catch {
    return null;
  }
}

export type GeolocationFailureReason =
  | "UNSUPPORTED"
  | "INSECURE_CONTEXT"
  | "PERMISSION_DENIED"
  | "POSITION_UNAVAILABLE"
  | "TIMEOUT";

export class GeolocationLookupError extends Error {
  reason: GeolocationFailureReason;
  constructor(reason: GeolocationFailureReason, message: string) {
    super(message);
    this.reason = reason;
  }
}

function getPositionOnce(options: PositionOptions): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

/**
 * Request the browser's current coordinates using a two-stage strategy:
 * 1) High-accuracy device GPS (triggers permission prompt if needed)
 * 2) Relaxed network/cached fallback if GPS hardware is unavailable or times out.
 */
export async function requestCurrentBrowserLocation(): Promise<GeoPoint> {
  if (typeof window === "undefined" || typeof navigator === "undefined" || !navigator.geolocation) {
    throw new GeolocationLookupError("UNSUPPORTED", "Geolocation unsupported");
  }

  if (!window.isSecureContext) {
    throw new GeolocationLookupError("INSECURE_CONTEXT", "HTTPS required for geolocation");
  }

  if (navigator.permissions?.query) {
    try {
      const perm = await navigator.permissions.query({ name: "geolocation" });
      if (perm.state === "denied") {
        throw new GeolocationLookupError("PERMISSION_DENIED", "Location permission denied");
      }
    } catch (err) {
      if (err instanceof GeolocationLookupError) throw err;
    }
  }

  try {
    const pos = await getPositionOnce({
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000,
    });
    return {
      lat: Number(pos.coords.latitude.toFixed(6)),
      lng: Number(pos.coords.longitude.toFixed(6)),
    };
  } catch (err) {
    const geoErr = err as GeolocationPositionError | undefined;
    if (geoErr?.code === 1) {
      throw new GeolocationLookupError("PERMISSION_DENIED", "Location permission denied");
    }

    // Retry with relaxed accuracy & longer cache window (helps indoors / no GPS chip)
    try {
      const fallbackPos = await getPositionOnce({
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 300000,
      });
      return {
        lat: Number(fallbackPos.coords.latitude.toFixed(6)),
        lng: Number(fallbackPos.coords.longitude.toFixed(6)),
      };
    } catch (fallbackErr) {
      const fbErr = fallbackErr as GeolocationPositionError | undefined;
      if (fbErr?.code === 1) {
        throw new GeolocationLookupError("PERMISSION_DENIED", "Location permission denied");
      }
      if (fbErr?.code === 3) {
        throw new GeolocationLookupError("TIMEOUT", "Location request timed out");
      }
      throw new GeolocationLookupError("POSITION_UNAVAILABLE", "Location unavailable");
    }
  }
}
