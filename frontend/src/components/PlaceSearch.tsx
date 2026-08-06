import { useEffect, useState } from "react";
import { searchPlaces } from "../services/nominatimService";
import type { PlaceSearchResult } from "../types/editor";

type PlaceSearchProps = {
  existingStops: {
    id: number;
    placeId?: string;
    longitude?: number;
    latitude?: number;
    name: string;
  }[];
  ignoredStopId?: number;
  onCancel: () => void;
  onSelect: (place: PlaceSearchResult) => void;
};

function isDuplicatePlace(
  place: PlaceSearchResult,
  stops: PlaceSearchProps["existingStops"],
  ignoredStopId?: number,
) {
  return stops.some((stop) => {
    if (stop.id === ignoredStopId) {
      return false;
    }

    const sameCoordinates =
      Number.isFinite(stop.longitude) &&
      Number.isFinite(stop.latitude) &&
      Math.abs((stop.longitude ?? 0) - place.longitude) < 0.0001 &&
      Math.abs((stop.latitude ?? 0) - place.latitude) < 0.0001;
    const samePlaceId = stop.placeId === place.id;

    return sameCoordinates || samePlaceId;
  });
}

export function PlaceSearch({
  existingStops,
  ignoredStopId,
  onCancel,
  onSelect,
}: PlaceSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlaceSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const trimmedQuery = query.trim();

    if (trimmedQuery.length < 3) {
      setResults([]);
      setIsLoading(false);
      setError("");
      return;
    }

    const controller = new AbortController();
    const debounceTimer = window.setTimeout(() => {
      setIsLoading(true);
      setError("");

      searchPlaces(trimmedQuery, controller.signal)
        .then((places) => setResults(places))
        .catch((searchError: unknown) => {
          if (controller.signal.aborted) {
            return;
          }

          setResults([]);
          setError(
            searchError instanceof Error
              ? searchError.message
              : "Place search failed. Please try again.",
          );
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setIsLoading(false);
          }
        });
    }, 600);

    return () => {
      window.clearTimeout(debounceTimer);
      controller.abort();
    };
  }, [query, retryCount]);

  const showEmptyState =
    query.trim().length >= 3 && !isLoading && !error && results.length === 0;

  return (
    <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Search place
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Add real map locations from OpenStreetMap search.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md px-2 py-1 text-sm font-semibold text-slate-500 transition hover:bg-white hover:text-ink"
        >
          Cancel
        </button>
      </div>

      <input
        autoFocus
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search Christchurch, Lake Tekapo..."
        className="mt-4 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-ink outline-none transition placeholder:text-slate-400 focus:border-route focus:ring-2 focus:ring-route/15"
      />

      {query.trim().length > 0 && query.trim().length < 3 ? (
        <p className="mt-3 text-sm text-slate-500">
          Type at least 3 characters to search.
        </p>
      ) : null}

      {isLoading ? (
        <p className="mt-3 text-sm font-semibold text-slate-500">
          Searching places...
        </p>
      ) : null}

      {error ? (
        <div className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="mt-2 rounded-md bg-white px-3 py-1 text-red-700 transition hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      ) : null}

      {showEmptyState ? (
        <p className="mt-3 text-sm text-slate-500">No matching places found.</p>
      ) : null}

      {results.length > 0 ? (
        <div className="mt-3 space-y-2">
          {results.map((place) => {
            const isDuplicate = isDuplicatePlace(
              place,
              existingStops,
              ignoredStopId,
            );

            return (
              <button
                key={place.id}
                type="button"
                disabled={isDuplicate}
                onClick={() => onSelect(place)}
                className="w-full rounded-md border border-slate-200 bg-white p-3 text-left transition hover:border-route hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="block text-sm font-bold text-ink">
                  {place.name}
                </span>
                <span className="mt-1 block text-sm text-slate-500">
                  {place.fullName}
                </span>
                <span className="mt-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {isDuplicate
                    ? "Already added"
                    : [place.region, place.country, place.type]
                        .filter(Boolean)
                        .join(" · ") || "OpenStreetMap result"}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      <p className="mt-4 text-xs font-semibold text-slate-400">
        Search data © OpenStreetMap contributors
      </p>
    </div>
  );
}
