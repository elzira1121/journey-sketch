import * as maplibregl from "maplibre-gl";
import {
  type GeoJSONSource,
  type LngLatBoundsLike,
  type Map as MapLibreMap,
  type Marker,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useMemo, useRef } from "react";
import { mapStyleUrl } from "../services/mapConfig";
import { hasValidCoordinates } from "../services/osrmService";
import type { DirectionsRoute, EditorStyle, TripStop } from "../types/editor";

type TravelMapProps = {
  title: string;
  stops: TripStop[];
  route: DirectionsRoute | null;
  selectedStopId: number | null;
  style: EditorStyle;
  onSelectStop: (id: number) => void;
};

const routeSourceId = "journeysketch-route";
const routeLayerId = "journeysketch-route-line";

function buildMarkerElement(
  stop: TripStop,
  routeColor: string,
  isSelected: boolean,
  labelStyle: EditorStyle["labelStyle"],
) {
  const markerElement = document.createElement("button");
  markerElement.type = "button";
  markerElement.className = "grid justify-items-center transition";
  markerElement.style.transform = isSelected ? "scale(1.16)" : "scale(1)";

  const numberElement = document.createElement("span");
  numberElement.textContent = String(stop.stopOrder ?? stop.order);
  numberElement.className =
    "flex size-8 items-center justify-center rounded-full border-2 border-white text-xs font-black text-white shadow-lg";
  numberElement.style.backgroundColor = routeColor;
  numberElement.style.boxShadow = isSelected
    ? "0 0 0 6px rgba(249,115,22,0.22), 0 12px 24px rgba(15,23,42,0.2)"
    : "0 8px 20px rgba(15,23,42,0.18)";
  markerElement.appendChild(numberElement);

  if (
    labelStyle !== "minimal" &&
    stop.name &&
    stop.name !== "Untitled stop"
  ) {
    const labelElement = document.createElement("span");
    labelElement.textContent = stop.name;
    labelElement.className =
      labelStyle === "bold"
        ? "mt-1 max-w-36 truncate whitespace-nowrap rounded-md bg-ink px-2 py-1 text-xs font-black text-white shadow-sm"
        : "mt-1 max-w-36 truncate whitespace-nowrap rounded-full bg-white px-2 py-1 text-xs font-bold text-ink shadow-sm";
    markerElement.appendChild(labelElement);
  }

  return markerElement;
}

function buildPopupElement(stop: TripStop) {
  const popupElement = document.createElement("div");
  const nameElement = document.createElement("strong");
  const locationElement = document.createElement("p");

  nameElement.textContent = stop.name;
  locationElement.textContent = stop.fullName ?? "";
  locationElement.className = "mt-1 text-sm";
  popupElement.appendChild(nameElement);
  popupElement.appendChild(locationElement);

  return popupElement;
}

function getRouteGeoJson(route: DirectionsRoute | null): GeoJSON.Feature {
  return {
    type: "Feature",
    properties: {},
    geometry:
      route?.geometry ?? {
        type: "LineString",
        coordinates: [],
      },
  };
}

export function TravelMap({
  title,
  stops,
  route,
  selectedStopId,
  style,
  onSelectStop,
}: TravelMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const markerByStopIdRef = useRef<globalThis.Map<number, Marker>>(new Map());
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const validStops = useMemo(() => stops.filter(hasValidCoordinates), [stops]);
  const stopViewportKey = validStops
    .map((stop) => `${stop.id}:${stop.longitude}:${stop.latitude}`)
    .join("|");
  const routeViewportKey =
    route?.geometry.coordinates
      .map((coordinate) => coordinate.join(","))
      .join("|") ?? "";

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) {
      return;
    }

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: mapStyleUrl,
      center: [172.6362, -43.5321],
      zoom: 5,
      attributionControl: { compact: true },
      scrollZoom: false,
      touchZoomRotate: false,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }));
    map.doubleClickZoom.disable();
    map.dragRotate.disable();
    map.touchPitch.disable();
    map.touchZoomRotate.disableRotation();

    map.on("load", () => {
      map.addSource(routeSourceId, {
        type: "geojson",
        data: getRouteGeoJson(null),
      });
      map.addLayer({
        id: routeLayerId,
        type: "line",
        source: routeSourceId,
        layout: {
          "line-cap": "round",
          "line-join": "round",
        },
        paint: {
          "line-color": "#0f766e",
          "line-width": 5,
          "line-opacity": 0.9,
        },
      });
    });

    resizeObserverRef.current = new ResizeObserver(() => map.resize());
    resizeObserverRef.current.observe(mapContainerRef.current);
    mapRef.current = map;

    return () => {
      resizeObserverRef.current?.disconnect();
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;

    if (!map) {
      return;
    }

    markersRef.current.forEach((marker) => marker.remove());
    markerByStopIdRef.current.clear();
    markersRef.current = validStops.map((stop) => {
      const marker = new maplibregl.Marker({
        element: buildMarkerElement(
          stop,
          style.routeColor,
          selectedStopId === stop.id,
          style.labelStyle,
        ),
      })
        .setLngLat([stop.longitude ?? 0, stop.latitude ?? 0])
        .setPopup(
          new maplibregl.Popup({ offset: 18 }).setDOMContent(
            buildPopupElement(stop),
          ),
        )
        .addTo(map);

      marker.getElement().addEventListener("click", () => onSelectStop(stop.id));
      markerByStopIdRef.current.set(stop.id, marker);

      return marker;
    });
  }, [
    onSelectStop,
    selectedStopId,
    stopViewportKey,
    style.labelStyle,
    style.routeColor,
    validStops,
  ]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map) {
      return;
    }

    const updateRoute = () => {
      const source = map.getSource(routeSourceId) as GeoJSONSource | undefined;

      if (source) {
        source.setData(getRouteGeoJson(route));
      }

      if (map.getLayer(routeLayerId)) {
        map.setPaintProperty(routeLayerId, "line-color", style.routeColor);
      }
    };

    if (map.isStyleLoaded()) {
      updateRoute();
    } else {
      map.once("load", updateRoute);
    }
  }, [route, style.routeColor]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map || validStops.length === 0) {
      return;
    }

    const bounds = new maplibregl.LngLatBounds();
    validStops.forEach((stop) => {
      bounds.extend([stop.longitude ?? 0, stop.latitude ?? 0]);
    });

    route?.geometry.coordinates.forEach((coordinate) => {
      bounds.extend(coordinate as [number, number]);
    });

    if (validStops.length === 1) {
      map.flyTo({
        center: [validStops[0].longitude ?? 0, validStops[0].latitude ?? 0],
        zoom: 10,
        essential: true,
      });
      return;
    }

      map.fitBounds(bounds as LngLatBoundsLike, {
      padding: { top: 72, right: 72, bottom: 72, left: 72 },
      maxZoom: 12,
      duration: 650,
    });
  }, [route, routeViewportKey, stopViewportKey, validStops]);

  useEffect(() => {
    const map = mapRef.current;
    const selectedStop = validStops.find((stop) => stop.id === selectedStopId);

    if (!map || !selectedStop) {
      return;
    }

    map.flyTo({
      center: [selectedStop.longitude ?? 0, selectedStop.latitude ?? 0],
      zoom: Math.max(map.getZoom(), 10),
      essential: true,
    });
    const selectedMarker = markerByStopIdRef.current.get(selectedStop.id);
    selectedMarker?.getPopup()?.addTo(map);
  }, [selectedStopId, validStops]);

  return (
    <div
      className="relative min-h-[440px] overflow-hidden rounded-[20px] border border-[#eadfd4] bg-white shadow-sm md:min-h-[560px] xl:min-h-[calc(100vh-238px)]"
      style={{ backgroundColor: style.canvasBackground }}
    >
      <div ref={mapContainerRef} className="absolute inset-0" />
      <div className="pointer-events-none absolute left-5 top-5 rounded-md border border-slate-200 bg-white/95 px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm backdrop-blur">
        {title || "Untitled trip"}
      </div>
      <div className="pointer-events-none absolute bottom-2 left-2 rounded bg-white/90 px-2 py-1 text-[11px] font-semibold text-slate-500 shadow-sm">
        © OpenStreetMap contributors · OpenFreeMap
      </div>
    </div>
  );
}
