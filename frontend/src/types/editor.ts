export type TransportMode = "driving" | "walking" | "cycling";

export type TripStop = {
  id: number;
  placeId?: string;
  order: number;
  stopOrder: number;
  name: string;
  fullName?: string;
  longitude?: number;
  latitude?: number;
  dayNumber: number;
  notes: string;
};

export type EditorStyle = {
  routeColor: string;
  labelStyle: "classic" | "minimal" | "bold";
  canvasBackground: string;
};

export type SavedTrip = {
  title: string;
  stops: TripStop[];
  style: EditorStyle;
  transportMode: TransportMode;
};

export type PlaceSearchResult = {
  id: string;
  name: string;
  fullName: string;
  longitude: number;
  latitude: number;
  country?: string;
  region?: string;
  type?: string;
};

export type RouteSummary = {
  distanceMeters: number;
  durationSeconds: number;
};

export type DirectionsRoute = {
  geometry: GeoJSON.LineString;
  summary: RouteSummary;
};
