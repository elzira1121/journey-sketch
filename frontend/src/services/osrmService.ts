import type {
  DirectionsRoute,
  TransportMode,
  TripStop,
} from "../types/editor";

type OsrmRoute = {
  distance?: number;
  duration?: number;
  geometry?: GeoJSON.LineString;
};

type OsrmRouteResponse = {
  code?: string;
  message?: string;
  routes?: OsrmRoute[];
};

export function hasValidCoordinates(stop: TripStop) {
  return Number.isFinite(stop.longitude) && Number.isFinite(stop.latitude);
}

function assertDrivingMode(transportMode: TransportMode) {
  if (transportMode !== "driving") {
    throw new Error("Only driving routes are available in this MVP.");
  }
}

export async function getDrivingRoute(
  stops: TripStop[],
  transportMode: TransportMode,
  signal?: AbortSignal,
): Promise<DirectionsRoute> {
  assertDrivingMode(transportMode);

  const validStops = stops.filter(hasValidCoordinates);

  if (validStops.length < 2) {
    throw new Error("At least two mapped stops are required for routing.");
  }

  const coordinates = validStops
    .map((stop) => `${Number(stop.longitude)},${Number(stop.latitude)}`)
    .join(";");
  const searchParams = new URLSearchParams({
    overview: "full",
    geometries: "geojson",
    steps: "false",
  });

  const response = await fetch(
    `https://router.project-osrm.org/route/v1/driving/${coordinates}?${searchParams.toString()}`,
    { signal },
  );

  if (!response.ok) {
    throw new Error("Route unavailable.");
  }

  const data = (await response.json()) as OsrmRouteResponse;

  if (data.code && data.code !== "Ok") {
    throw new Error(data.message || "Route unavailable.");
  }

  const route = data.routes?.[0];

  if (
    !route?.geometry ||
    !Number.isFinite(route.distance) ||
    !Number.isFinite(route.duration)
  ) {
    throw new Error("Route unavailable.");
  }

  return {
    geometry: route.geometry,
    summary: {
      distanceMeters: route.distance ?? 0,
      durationSeconds: route.duration ?? 0,
    },
  };
}
