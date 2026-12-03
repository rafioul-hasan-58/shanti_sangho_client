export interface CountryFeature {
  type: "Feature";
  properties: {
    name: string;
    iso: string;
    bbox?: [number, number, number, number];
  };
  geometry: {
    type: "Polygon" | "MultiPolygon";
    coordinates: number[][][] | number[][][][];
  };
}

interface CountryFeatureCollection {
  type: "FeatureCollection";
  features: CountryFeature[];
}

let bangladeshPromise: Promise<CountryFeature | null> | null = null;
let worldCountriesPromise: Promise<CountryFeature[]> | null = null;

function isPointInRing(x: number, y: number, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];

    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isPointInPolygonRings(x: number, y: number, rings: number[][][]): boolean {
  if (rings.length === 0 || !isPointInRing(x, y, rings[0])) {
    return false;
  }
  for (let i = 1; i < rings.length; i++) {
    if (isPointInRing(x, y, rings[i])) {
      return false;
    }
  }
  return true;
}

export function isPointInCountry(lat: number, lng: number, feature: CountryFeature): boolean {
  const bbox = feature.properties.bbox;
  if (bbox && (lng < bbox[0] || lng > bbox[2] || lat < bbox[1] || lat > bbox[3])) {
    return false;
  }

  const { type, coordinates } = feature.geometry;
  if (type === "Polygon") {
    return isPointInPolygonRings(lng, lat, coordinates as number[][][]);
  }
  if (type === "MultiPolygon") {
    const polys = coordinates as number[][][][];
    return polys.some((poly) => isPointInPolygonRings(lng, lat, poly));
  }
  return false;
}

async function getBangladeshFeature(): Promise<CountryFeature | null> {
  if (!bangladeshPromise) {
    bangladeshPromise = fetch("/geo/bangladesh.geojson")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<CountryFeatureCollection>;
      })
      .then((fc) => fc.features?.[0] ?? null)
      .catch(() => {
        bangladeshPromise = null;
        return null;
      });
  }
  return bangladeshPromise;
}

async function getWorldCountries(): Promise<CountryFeature[]> {
  if (!worldCountriesPromise) {
    worldCountriesPromise = fetch("/geo/world-countries.geojson")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<CountryFeatureCollection>;
      })
      .then((fc) => fc.features ?? [])
      .catch(() => {
        worldCountriesPromise = null;
        return [];
      });
  }
  return worldCountriesPromise;
}

/**
 * Detects which country polygon contains `(lat, lng)` from static local GeoJSON assets.
 * Checks the lightweight high-detail Bangladesh file first for instant response.
 */
export async function detectCountryForCoordinates(
  lat: number,
  lng: number
): Promise<CountryFeature | null> {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const bangladesh = await getBangladeshFeature();
  if (bangladesh && isPointInCountry(lat, lng, bangladesh)) {
    return bangladesh;
  }

  const countries = await getWorldCountries();
  for (const country of countries) {
    if (isPointInCountry(lat, lng, country)) {
      return country;
    }
  }
  return null;
}

/**
 * Builds a world polygon with the target country cut out using Web Mercator-safe bounds
 * so Leaflet can subtly soften surrounding countries with `fillRule: "evenodd"`.
 */
export function createCountryInverseMaskFeature(country: CountryFeature) {
  const exteriorRings: number[][][] =
    country.geometry.type === "Polygon"
      ? [(country.geometry.coordinates as number[][][])[0]]
      : (country.geometry.coordinates as number[][][][]).map((poly) => poly[0]);

  const worldRing: number[][] = [
    [-180, -85],
    [180, -85],
    [180, 85],
    [-180, 85],
    [-180, -85],
  ];

  return {
    type: "Feature" as const,
    properties: {},
    geometry: {
      type: "Polygon" as const,
      coordinates: [worldRing, ...exteriorRings],
    },
  };
}
