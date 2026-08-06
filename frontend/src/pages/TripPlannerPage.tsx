import { type DragEvent, useEffect, useMemo, useRef, useState } from "react";
import { PlaceSearch } from "../components/PlaceSearch";
import { TravelMap } from "../components/TravelMap";
import {
  getDrivingRoute,
  hasValidCoordinates,
} from "../services/osrmService";
import type {
  DirectionsRoute,
  EditorStyle,
  PlaceSearchResult,
  SavedTrip,
  TransportMode,
  TripStop,
} from "../types/editor";

const storageKey = "journeysketch.editor.trip";

const knownStopCoordinates: Record<string, Pick<TripStop, "longitude" | "latitude" | "fullName">> = {
  christchurch: {
    longitude: 172.6362,
    latitude: -43.5321,
    fullName: "Christchurch, Canterbury, New Zealand",
  },
  "lake tekapo": {
    longitude: 170.4771,
    latitude: -44.0047,
    fullName: "Lake Tekapo, Canterbury, New Zealand",
  },
  "mount cook": {
    longitude: 170.1418,
    latitude: -43.595,
    fullName: "Aoraki / Mount Cook, Canterbury, New Zealand",
  },
  queenstown: {
    longitude: 168.6626,
    latitude: -45.0312,
    fullName: "Queenstown, Otago, New Zealand",
  },
};

const defaultStops: TripStop[] = [
  {
    id: 1,
    order: 1,
    stopOrder: 1,
    name: "Christchurch",
    fullName: "Christchurch, Canterbury, New Zealand",
    longitude: 172.6362,
    latitude: -43.5321,
    dayNumber: 1,
    notes: "Pick up the rental car and walk through the Botanic Gardens.",
  },
  {
    id: 2,
    order: 2,
    stopOrder: 2,
    name: "Lake Tekapo",
    fullName: "Lake Tekapo, Canterbury, New Zealand",
    longitude: 170.4771,
    latitude: -44.0047,
    dayNumber: 2,
    notes: "Stop by the lakefront and stay for the dark sky reserve.",
  },
  {
    id: 3,
    order: 3,
    stopOrder: 3,
    name: "Mount Cook",
    fullName: "Aoraki / Mount Cook, Canterbury, New Zealand",
    longitude: 170.1418,
    latitude: -43.595,
    dayNumber: 3,
    notes: "Leave time for the Hooker Valley Track if the weather is clear.",
  },
  {
    id: 4,
    order: 4,
    stopOrder: 4,
    name: "Queenstown",
    fullName: "Queenstown, Otago, New Zealand",
    longitude: 168.6626,
    latitude: -45.0312,
    dayNumber: 4,
    notes: "Base for lake views, food, and the next day drive.",
  },
];

const defaultTrip: SavedTrip = {
  title: "New Zealand South Island Road Trip",
  stops: defaultStops,
  style: {
    routeColor: "#0f766e",
    labelStyle: "classic",
    canvasBackground: "#f8fafc",
  },
  transportMode: "driving",
};

const routeColorOptions = ["#0f766e", "#f97316", "#3b82f6", "#be123c"];
const backgroundOptions = ["#f8fafc", "#fff7ed", "#eefcf6", "#eff6ff"];
const transportOptions: { label: string; value: TransportMode }[] = [
  { label: "Driving", value: "driving" },
  { label: "Walking", value: "walking" },
  { label: "Cycling", value: "cycling" },
];

function reorderStops(stops: TripStop[]) {
  return stops.map((stop, index) => ({
    ...stop,
    order: index + 1,
    stopOrder: index + 1,
    dayNumber: index + 1,
  }));
}

function normalizeStop(stop: Partial<TripStop>, index: number): TripStop {
  const name = stop.name ?? "Untitled stop";
  const knownCoordinates = knownStopCoordinates[name.toLowerCase()];

  return {
    id: stop.id ?? Date.now() + index,
    placeId: stop.placeId,
    order: index + 1,
    stopOrder: index + 1,
    name,
    fullName: stop.fullName ?? knownCoordinates?.fullName,
    longitude: stop.longitude ?? knownCoordinates?.longitude,
    latitude: stop.latitude ?? knownCoordinates?.latitude,
    dayNumber: index + 1,
    notes: stop.notes ?? "",
  };
}

function loadSavedTrip(): SavedTrip {
  if (typeof window === "undefined") {
    return defaultTrip;
  }

  try {
    const savedTrip = window.localStorage.getItem(storageKey);
    if (!savedTrip) {
      return defaultTrip;
    }

    const parsedTrip = JSON.parse(savedTrip) as Partial<SavedTrip>;
    return {
      ...defaultTrip,
      ...parsedTrip,
      style: { ...defaultTrip.style, ...parsedTrip.style },
      transportMode:
        parsedTrip.transportMode === "driving"
          ? parsedTrip.transportMode
          : defaultTrip.transportMode,
      stops: Array.isArray(parsedTrip.stops)
        ? parsedTrip.stops.map(normalizeStop)
        : defaultTrip.stops,
    };
  } catch {
    return defaultTrip;
  }
}

function formatDistance(distanceMeters: number) {
  if (distanceMeters < 1000) {
    return `${Math.round(distanceMeters)} m`;
  }

  return `${(distanceMeters / 1000).toFixed(1)} km`;
}

function formatDuration(durationSeconds: number) {
  const totalMinutes = Math.round(durationSeconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${totalMinutes} min`;
  }

  return `${hours} hr ${minutes} min`;
}

function StopCard({
  stop,
  stops,
  isSelected,
  isDragging,
  onChange,
  onDelete,
  onSelect,
  onToggleExpanded,
  onPlaceChange,
  onDragStart,
  onDragEnter,
  onDragOver,
  onDrop,
}: {
  stop: TripStop;
  stops: TripStop[];
  isSelected: boolean;
  isDragging: boolean;
  onChange: (stop: TripStop) => void;
  onDelete: () => void;
  onSelect: () => void;
  onToggleExpanded: () => void;
  onPlaceChange: (place: PlaceSearchResult) => void;
  onDragStart: () => void;
  onDragEnter: () => void;
  onDragOver: (event: DragEvent<HTMLElement>) => void;
  onDrop: () => void;
}) {
  const [isChangingPlace, setIsChangingPlace] = useState(false);
  const cardRef = useRef<HTMLElement | null>(null);
  const shortLocation =
    stop.fullName
      ?.split(",")
      .slice(1, 3)
      .map((part) => part.trim())
      .filter(Boolean)
      .join(", ") || "No map location selected";

  useEffect(() => {
    if (isSelected) {
      cardRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    } else {
      setIsChangingPlace(false);
    }
  }, [isSelected]);

  return (
    <article
      ref={cardRef}
      onClick={onSelect}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={`rounded-2xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        isSelected
          ? "border-[#ff9f8a] bg-[#fff6f2] ring-2 ring-[#ff9f8a]/15"
          : "border-[#eadfd4]"
      } ${isDragging ? "opacity-55" : ""}`}
      aria-label={`Stop ${stop.stopOrder}: ${stop.name}`}
    >
      <div className="flex items-start gap-3 p-3">
        <button
          type="button"
          draggable
          onDragStart={(event) => {
            event.dataTransfer.effectAllowed = "move";
            onDragStart();
          }}
          onDragEnd={onDrop}
          className="flex size-8 shrink-0 cursor-grab items-center justify-center rounded-full bg-[#e7f7f3] text-sm font-bold text-route active:cursor-grabbing"
          aria-label={`Drag stop ${stop.stopOrder}`}
          title="Drag to reorder"
        >
          {stop.stopOrder}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onSelect();
              }}
              className="min-w-0 flex-1 text-left"
            >
              <span className="block truncate text-sm font-semibold text-[#374151]">
                {stop.name}
              </span>
              <span className="mt-1 block truncate text-xs text-[#8a95a5]">
                {shortLocation}
              </span>
            </button>
            <div className="flex shrink-0 items-center gap-2">
              <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#68707d] ring-1 ring-[#eadfd4]">
                Day {stop.dayNumber}
              </span>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onToggleExpanded();
                }}
                className="flex size-7 items-center justify-center rounded-full text-[#8a95a5] transition hover:bg-white hover:text-[#ff7a59]"
                aria-label={isSelected ? "Collapse stop" : "Expand stop"}
              >
                <span
                  className={`text-sm transition ${isSelected ? "rotate-180" : ""}`}
                >
                  v
                </span>
              </button>
            </div>
          </div>

          {isSelected ? (
            <div className="mt-4 border-t border-[#eadfd4] pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setIsChangingPlace((current) => !current);
                  }}
                  className="rounded-full border border-[#eadfd4] bg-white px-3 py-1.5 text-xs font-semibold text-route shadow-sm transition hover:border-route"
                >
                  Replace place
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onDelete();
                  }}
                  className="rounded-full px-3 py-1.5 text-xs font-semibold text-[#9a7b70] transition hover:bg-white hover:text-[#d24c37]"
                >
                  Delete
                </button>
              </div>

              {isChangingPlace ? (
                <div
                  onClick={(event) => event.stopPropagation()}
                  onDragEnter={(event) => event.stopPropagation()}
                  onDragOver={(event) => event.stopPropagation()}
                  onDrop={(event) => event.stopPropagation()}
                >
                  <PlaceSearch
                    existingStops={stops}
                    ignoredStopId={stop.id}
                    onCancel={() => setIsChangingPlace(false)}
                    onSelect={(place) => {
                      onPlaceChange(place);
                      setIsChangingPlace(false);
                    }}
                  />
                </div>
              ) : null}

              <label className="mt-4 block text-xs font-semibold uppercase tracking-wide text-[#8a95a5]">
                Notes
                <textarea
                  value={stop.notes}
                  onChange={(event) =>
                    onChange({ ...stop, notes: event.target.value })
                  }
                  rows={3}
                  className="mt-2 w-full resize-none rounded-xl border border-[#eadfd4] bg-white px-3 py-2 text-sm leading-6 text-[#4b5563] outline-none transition focus:border-route focus:ring-2 focus:ring-route/15"
                />
              </label>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function StopsPanel({
  title,
  stops,
  selectedStopId,
  draggedStopId,
  isSearchOpen,
  onTitleChange,
  onAddStop,
  onCancelSearch,
  onPlaceSelect,
  onStopChange,
  onStopPlaceChange,
  onDeleteStop,
  onSelectStop,
  onToggleStop,
  onDragStart,
  onDragEnter,
  onDragOver,
  onDrop,
}: {
  title: string;
  stops: TripStop[];
  selectedStopId: number | null;
  draggedStopId: number | null;
  isSearchOpen: boolean;
  onTitleChange: (title: string) => void;
  onAddStop: () => void;
  onCancelSearch: () => void;
  onPlaceSelect: (place: PlaceSearchResult) => void;
  onStopChange: (stop: TripStop) => void;
  onStopPlaceChange: (stopId: number, place: PlaceSearchResult) => void;
  onDeleteStop: (id: number) => void;
  onSelectStop: (id: number) => void;
  onToggleStop: (id: number) => void;
  onDragStart: (id: number) => void;
  onDragEnter: (id: number) => void;
  onDragOver: (event: DragEvent<HTMLElement>) => void;
  onDrop: () => void;
}) {
  return (
    <aside className="flex min-h-0 flex-col rounded-[20px] border border-[#eadfd4] bg-white/95 shadow-sm xl:h-[calc(100vh-104px)]">
      <div>
        <div className="border-b border-[#eadfd4] p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff7a59]">
          JourneySketch Editor
        </p>
        <label className="mt-4 block text-xs font-semibold uppercase tracking-wide text-[#8a95a5]">
          Journey title
          <input
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#eadfd4] bg-[#fffdf9] px-3 py-3 text-xl font-semibold leading-tight text-[#2f3440] outline-none transition focus:border-route focus:ring-2 focus:ring-route/15"
          />
        </label>
        <p className="mt-2 text-sm leading-6 text-[#8a95a5]">
          Saved on this device
        </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-[#374151]">Trip stops</h2>
          <p className="mt-1 text-xs text-[#8a95a5]">
            Drag numbers to reorder the journey.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddStop}
          className="shrink-0 rounded-full bg-[#ff7a59] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#f26443]"
        >
          Add Place
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-auto px-5 pb-5">
        {isSearchOpen ? (
          <PlaceSearch
            existingStops={stops}
            onCancel={onCancelSearch}
            onSelect={onPlaceSelect}
          />
        ) : null}

        {stops.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-[#eadfd4] bg-[#fff9f2] p-6 text-center">
            <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-white text-xl shadow-sm">
              +
            </div>
            <p className="mt-4 text-sm font-semibold text-[#374151]">
              Start by adding your first destination.
            </p>
          </div>
        ) : (
          <div className="mt-1 space-y-2">
            {stops.map((stop) => (
              <StopCard
                key={stop.id}
                stop={stop}
                stops={stops}
                isSelected={selectedStopId === stop.id}
                isDragging={draggedStopId === stop.id}
                onChange={onStopChange}
                onPlaceChange={(place) => onStopPlaceChange(stop.id, place)}
                onDelete={() => onDeleteStop(stop.id)}
                onSelect={() => onSelectStop(stop.id)}
                onToggleExpanded={() => onToggleStop(stop.id)}
                onDragStart={() => onDragStart(stop.id)}
                onDragEnter={() => onDragEnter(stop.id)}
                onDragOver={onDragOver}
                onDrop={onDrop}
              />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

function StyleControls({
  style,
  transportMode,
  onStyleChange,
  onTransportModeChange,
}: {
  style: EditorStyle;
  transportMode: TransportMode;
  onStyleChange: (style: EditorStyle) => void;
  onTransportModeChange: (transportMode: TransportMode) => void;
}) {
  return (
    <div className="rounded-[20px] border border-[#eadfd4] bg-white px-4 py-3 shadow-sm">
      <div className="grid gap-3 md:grid-cols-4">
        <div className="rounded-xl border border-[#eadfd4] bg-[#fffdf9] px-3 py-3">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[#8a95a5]">
            Route colour
          </h2>
          <div className="mt-3 flex gap-2">
            {routeColorOptions.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Use ${color} route colour`}
                onClick={() => onStyleChange({ ...style, routeColor: color })}
                className={`size-9 rounded-full border-2 transition ${
                  style.routeColor === color
                    ? "border-ink"
                    : "border-white shadow-sm ring-1 ring-slate-200"
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        <label className="rounded-xl border border-[#eadfd4] bg-[#fffdf9] px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#8a95a5]">
          Label style
          <select
            value={style.labelStyle}
            onChange={(event) =>
              onStyleChange({
                ...style,
                labelStyle: event.target.value as EditorStyle["labelStyle"],
              })
            }
            className="mt-3 block h-10 w-full rounded-lg border border-[#eadfd4] bg-white px-3 text-sm font-semibold normal-case tracking-normal text-[#374151] outline-none transition focus:border-route focus:ring-2 focus:ring-route/15"
          >
            <option value="classic">Classic labels</option>
            <option value="minimal">Minimal pins</option>
            <option value="bold">Bold tags</option>
          </select>
        </label>

        <label className="rounded-xl border border-[#eadfd4] bg-[#fffdf9] px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#8a95a5]">
          Transport
          <select
            value={transportMode}
            onChange={(event) =>
              onTransportModeChange(event.target.value as TransportMode)
            }
            className="mt-3 block h-10 w-full rounded-lg border border-[#eadfd4] bg-white px-3 text-sm font-semibold normal-case tracking-normal text-[#374151] outline-none transition focus:border-route focus:ring-2 focus:ring-route/15"
          >
            {transportOptions.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.value !== "driving"}
              >
                {option.label}
              </option>
            ))}
          </select>
          <span className="mt-2 block text-xs font-medium normal-case tracking-normal text-[#8a95a5]">
            Walking and cycling routes are coming later.
          </span>
        </label>

        <div className="rounded-xl border border-[#eadfd4] bg-[#fffdf9] px-3 py-3">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[#8a95a5]">
            Canvas background
          </h2>
          <div className="mt-3 flex gap-2">
            {backgroundOptions.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Use ${color} canvas background`}
                onClick={() =>
                  onStyleChange({ ...style, canvasBackground: color })
                }
                className={`size-9 rounded-md border-2 transition ${
                  style.canvasBackground === color
                    ? "border-ink"
                    : "border-white shadow-sm ring-1 ring-slate-200"
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function RoutePreview({
  stops,
  route,
  isLoading,
  error,
}: {
  stops: TripStop[];
  route: DirectionsRoute | null;
  isLoading: boolean;
  error: string;
}) {
  const firstStop = stops[0]?.name;
  const lastStop = stops[stops.length - 1]?.name;
  const routeTitle =
    firstStop && lastStop && firstStop !== lastStop
      ? `${firstStop} -> ${lastStop}`
      : firstStop || "Route summary";

  return (
    <div className="rounded-[20px] border border-[#eadfd4] bg-white px-4 py-3 shadow-sm">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#374151]">
            {routeTitle}
          </p>
          <p className="mt-1 text-xs text-[#8a95a5]">
            {stops.length > 1
              ? `${stops.length} destinations in order`
              : "Add at least two destinations to generate a route."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#68707d]">
          {isLoading ? (
            <span className="rounded-full bg-[#fff6f2] px-3 py-1.5 text-[#ff7a59]">
              Loading route...
            </span>
          ) : route ? (
            <>
              <span>{formatDistance(route.summary.distanceMeters)}</span>
              <span className="text-[#c8b9ad]">•</span>
              <span>{formatDuration(route.summary.durationSeconds)}</span>
              <span className="text-[#c8b9ad]">•</span>
              <span>Driving</span>
            </>
          ) : (
            <span className="rounded-full bg-[#fff9f2] px-3 py-1.5 text-[#8a95a5]">
              No route yet
            </span>
          )}
        </div>
      </div>
      {error ? (
        <p className="mt-3 rounded-xl bg-[#fff1ed] px-3 py-2 text-sm font-semibold text-[#b94731]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TripPlannerPage() {
  const [trip, setTrip] = useState<SavedTrip>(() => loadSavedTrip());
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedStopId, setSelectedStopId] = useState<number | null>(null);
  const [draggedStopId, setDraggedStopId] = useState<number | null>(null);
  const [route, setRoute] = useState<DirectionsRoute | null>(null);
  const [isRouteLoading, setIsRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState("");
  const validStops = useMemo(
    () => trip.stops.filter(hasValidCoordinates),
    [trip.stops],
  );
  const routeRequestKey = validStops
    .map((stop) => `${stop.stopOrder}:${stop.longitude},${stop.latitude}`)
    .join("|");

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(trip));
  }, [trip]);

  useEffect(() => {
    if (validStops.length < 2) {
      setRoute(null);
      setIsRouteLoading(false);
      setRouteError("");
      return;
    }

    const controller = new AbortController();
    setIsRouteLoading(true);
    setRouteError("");

    getDrivingRoute(
      validStops,
      trip.transportMode,
      controller.signal,
    )
      .then((directionsRoute) => setRoute(directionsRoute))
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setRoute(null);
        setRouteError(
          error instanceof Error
            ? error.message
            : "Route unavailable.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsRouteLoading(false);
        }
      });

    return () => controller.abort();
  }, [routeRequestKey, trip.transportMode]);

  const updateStop = (updatedStop: TripStop) => {
    setTrip((currentTrip) => ({
      ...currentTrip,
      stops: currentTrip.stops.map((stop) =>
        stop.id === updatedStop.id ? updatedStop : stop,
      ),
    }));
  };

  const changeStopPlace = (stopId: number, place: PlaceSearchResult) => {
    let nextSelectedStopId = stopId;

    setTrip((currentTrip) => {
      const duplicateStop = currentTrip.stops.find(
        (stop) =>
          stop.id !== stopId &&
          hasValidCoordinates(stop) &&
          (stop.placeId === place.id ||
            (Math.abs((stop.longitude ?? 0) - place.longitude) < 0.0001 &&
              Math.abs((stop.latitude ?? 0) - place.latitude) < 0.0001)),
      );

      if (duplicateStop) {
        nextSelectedStopId = duplicateStop.id;
        return currentTrip;
      }

      return {
        ...currentTrip,
        stops: currentTrip.stops.map((stop) =>
          stop.id === stopId
            ? {
                ...stop,
                placeId: place.id,
                name: place.name,
                fullName: place.fullName,
                longitude: place.longitude,
                latitude: place.latitude,
              }
            : stop,
        ),
      };
    });
    setSelectedStopId(nextSelectedStopId);
  };

  const moveDraggedStop = (targetStopId: number) => {
    setTrip((currentTrip) => {
      if (!draggedStopId || draggedStopId === targetStopId) {
        return currentTrip;
      }

      const stops = [...currentTrip.stops];
      const fromIndex = stops.findIndex((stop) => stop.id === draggedStopId);
      const toIndex = stops.findIndex((stop) => stop.id === targetStopId);

      if (fromIndex < 0 || toIndex < 0) {
        return currentTrip;
      }

      const [draggedStop] = stops.splice(fromIndex, 1);
      stops.splice(toIndex, 0, draggedStop);

      return {
        ...currentTrip,
        stops: reorderStops(stops),
      };
    });
  };

  const addSelectedPlace = (place: PlaceSearchResult) => {
    setTrip((currentTrip) => {
      const nextOrder = currentTrip.stops.length + 1;
      const duplicateStop = currentTrip.stops.find(
        (stop) =>
          hasValidCoordinates(stop) &&
          (stop.placeId === place.id ||
            (Math.abs((stop.longitude ?? 0) - place.longitude) < 0.0001 &&
              Math.abs((stop.latitude ?? 0) - place.latitude) < 0.0001)),
      );

      if (duplicateStop) {
        setSelectedStopId(duplicateStop.id);
        return currentTrip;
      }

      const nextStop: TripStop = {
        id: Date.now(),
        placeId: place.id,
        order: nextOrder,
        stopOrder: nextOrder,
        name: place.name,
        fullName: place.fullName,
        longitude: place.longitude,
        latitude: place.latitude,
        dayNumber: nextOrder,
        notes: "",
      };

      setSelectedStopId(nextStop.id);

      return {
        ...currentTrip,
        stops: [...currentTrip.stops, nextStop],
      };
    });
    setIsSearchOpen(false);
  };

  const deleteStop = (id: number) => {
    setTrip((currentTrip) => ({
      ...currentTrip,
      stops: reorderStops(currentTrip.stops.filter((stop) => stop.id !== id)),
    }));

    if (selectedStopId === id) {
      setSelectedStopId(null);
    }
  };

  return (
    <section className="grid gap-5 bg-[#fff9f2] xl:grid-cols-[380px_minmax(0,1fr)]">
      <StopsPanel
        title={trip.title}
        stops={trip.stops}
        selectedStopId={selectedStopId}
        draggedStopId={draggedStopId}
        isSearchOpen={isSearchOpen}
        onTitleChange={(title) =>
          setTrip((currentTrip) => ({ ...currentTrip, title }))
        }
        onAddStop={() => setIsSearchOpen(true)}
        onCancelSearch={() => setIsSearchOpen(false)}
        onPlaceSelect={addSelectedPlace}
        onStopChange={updateStop}
        onStopPlaceChange={changeStopPlace}
        onDeleteStop={deleteStop}
        onSelectStop={setSelectedStopId}
        onToggleStop={(id) =>
          setSelectedStopId((currentId) => (currentId === id ? null : id))
        }
        onDragStart={(id) => {
          setDraggedStopId(id);
          setSelectedStopId(id);
        }}
        onDragEnter={moveDraggedStop}
        onDragOver={(event) => event.preventDefault()}
        onDrop={() => setDraggedStopId(null)}
      />
      <div className="grid min-w-0 gap-4">
        <TravelMap
          title={trip.title}
          stops={trip.stops}
          route={route}
          selectedStopId={selectedStopId}
          style={trip.style}
          onSelectStop={setSelectedStopId}
        />
        <RoutePreview
          stops={trip.stops}
          route={route}
          isLoading={isRouteLoading}
          error={routeError}
        />
        <StyleControls
          style={trip.style}
          transportMode={trip.transportMode}
          onStyleChange={(style) =>
            setTrip((currentTrip) => ({ ...currentTrip, style }))
          }
          onTransportModeChange={(transportMode) =>
            setTrip((currentTrip) => ({ ...currentTrip, transportMode }))
          }
        />
      </div>
    </section>
  );
}
