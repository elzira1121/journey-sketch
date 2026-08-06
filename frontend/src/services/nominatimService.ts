import type { PlaceSearchResult } from "../types/editor";

type NominatimAddress = {
  country?: string;
  state?: string;
  region?: string;
  county?: string;
};

type NominatimSearchResult = {
  place_id: number;
  display_name: string;
  name?: string;
  lat: string;
  lon: string;
  type?: string;
  address?: NominatimAddress;
  boundingbox?: [string, string, string, string];
};

const searchCache = new Map<string, PlaceSearchResult[]>();
let lastRequestAt = 0;

function normalizeQuery(query: string) {
  return query.trim().replace(/\s+/g, " ").toLowerCase();
}

function wait(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (ms <= 0) {
      resolve();
      return;
    }

    const timer = window.setTimeout(resolve, ms);

    signal?.addEventListener(
      "abort",
      () => {
        window.clearTimeout(timer);
        reject(new DOMException("Search aborted", "AbortError"));
      },
      { once: true },
    );
  });
}

function toPlaceSearchResult(result: NominatimSearchResult): PlaceSearchResult {
  const latitude = Number(result.lat);
  const longitude = Number(result.lon);
  const displayNameParts = result.display_name.split(",");

  return {
    id: String(result.place_id),
    name: result.name || displayNameParts[0]?.trim() || result.display_name,
    fullName: result.display_name,
    latitude,
    longitude,
    country: result.address?.country,
    region:
      result.address?.state || result.address?.region || result.address?.county,
    type: result.type,
  };
}

export async function searchPlaces(
  query: string,
  signal?: AbortSignal,
): Promise<PlaceSearchResult[]> {
  const normalizedQuery = normalizeQuery(query);

  if (normalizedQuery.length < 3) {
    return [];
  }

  const cachedResults = searchCache.get(normalizedQuery);

  if (cachedResults) {
    return cachedResults;
  }

  const elapsed = Date.now() - lastRequestAt;
  await wait(Math.max(0, 1000 - elapsed), signal);

  const searchParams = new URLSearchParams({
    q: normalizedQuery,
    format: "jsonv2",
    addressdetails: "1",
    limit: "6",
  });

  lastRequestAt = Date.now();

  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?${searchParams.toString()}`,
    {
      headers: {
        "Accept-Language": navigator.language || "en",
      },
      signal,
    },
  );

  if (!response.ok) {
    throw new Error("Place search failed. Please try again.");
  }

  const data = (await response.json()) as NominatimSearchResult[];
  const results = data
    .map(toPlaceSearchResult)
    .filter(
      (result) =>
        Number.isFinite(result.latitude) && Number.isFinite(result.longitude),
    );

  searchCache.set(normalizedQuery, results);

  return results;
}
