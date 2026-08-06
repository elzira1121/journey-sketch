import { useEffect, useState } from "react";

type TripStop = {
  id: number;
  order: number;
  name: string;
  dayNumber: number;
  notes: string;
};

type EditorStyle = {
  routeColor: string;
  labelStyle: "classic" | "minimal" | "bold";
  canvasBackground: string;
};

type SavedTrip = {
  title: string;
  stops: TripStop[];
  style: EditorStyle;
};

const storageKey = "journeysketch.editor.trip";

const defaultStops: TripStop[] = [
  {
    id: 1,
    order: 1,
    name: "Christchurch",
    dayNumber: 1,
    notes: "Pick up the rental car and walk through the Botanic Gardens.",
  },
  {
    id: 2,
    order: 2,
    name: "Lake Tekapo",
    dayNumber: 2,
    notes: "Stop by the lakefront and stay for the dark sky reserve.",
  },
  {
    id: 3,
    order: 3,
    name: "Mount Cook",
    dayNumber: 3,
    notes: "Leave time for the Hooker Valley Track if the weather is clear.",
  },
  {
    id: 4,
    order: 4,
    name: "Queenstown",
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
};

const routeColorOptions = ["#0f766e", "#f97316", "#3b82f6", "#be123c"];
const backgroundOptions = ["#f8fafc", "#fff7ed", "#eefcf6", "#eff6ff"];

function loadSavedTrip(): SavedTrip {
  if (typeof window === "undefined") {
    return defaultTrip;
  }

  try {
    const savedTrip = window.localStorage.getItem(storageKey);
    return savedTrip ? { ...defaultTrip, ...JSON.parse(savedTrip) } : defaultTrip;
  } catch {
    return defaultTrip;
  }
}

function reorderStops(stops: TripStop[]) {
  return stops.map((stop, index) => ({ ...stop, order: index + 1 }));
}

function StopCard({
  stop,
  onChange,
  onDelete,
}: {
  stop: TripStop;
  onChange: (stop: TripStop) => void;
  onDelete: () => void;
}) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-sm font-bold text-route">
          {stop.order}
        </div>
        <div className="min-w-0 flex-1">
          <div className="grid gap-3 sm:grid-cols-[1fr_96px]">
            <label className="text-sm font-semibold text-slate-600">
              Place
              <input
                value={stop.name}
                onChange={(event) =>
                  onChange({ ...stop, name: event.target.value })
                }
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-base font-semibold text-ink outline-none transition focus:border-route focus:ring-2 focus:ring-route/15"
              />
            </label>
            <label className="text-sm font-semibold text-slate-600">
              Day
              <input
                min="1"
                type="number"
                value={stop.dayNumber}
                onChange={(event) =>
                  onChange({
                    ...stop,
                    dayNumber: Math.max(1, Number(event.target.value) || 1),
                  })
                }
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-base font-semibold text-ink outline-none transition focus:border-route focus:ring-2 focus:ring-route/15"
              />
            </label>
          </div>
          <label className="mt-3 block text-sm font-semibold text-slate-600">
            Notes
            <textarea
              value={stop.notes}
              onChange={(event) =>
                onChange({ ...stop, notes: event.target.value })
              }
              rows={3}
              className="mt-1 w-full resize-none rounded-md border border-slate-200 px-3 py-2 text-sm leading-6 text-slate-600 outline-none transition focus:border-route focus:ring-2 focus:ring-route/15"
            />
          </label>
          <button
            type="button"
            onClick={onDelete}
            className="mt-4 text-sm font-semibold text-red-600 transition hover:text-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

function StopsPanel({
  title,
  stops,
  onTitleChange,
  onAddStop,
  onStopChange,
  onDeleteStop,
}: {
  title: string;
  stops: TripStop[];
  onTitleChange: (title: string) => void;
  onAddStop: () => void;
  onStopChange: (stop: TripStop) => void;
  onDeleteStop: (id: number) => void;
}) {
  return (
    <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm xl:max-h-[calc(100vh-136px)] xl:overflow-auto">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-sunset">
          JourneySketch Editor
        </p>
        <label className="mt-2 block text-sm font-semibold text-slate-600">
          Trip title
          <input
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-2xl font-bold text-ink outline-none transition focus:border-route focus:ring-2 focus:ring-route/15"
          />
        </label>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Saved on this device
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Stops
        </h2>
        <button
          type="button"
          onClick={onAddStop}
          className="rounded-md bg-route px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
        >
          Add Place
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {stops.map((stop) => (
          <StopCard
            key={stop.id}
            stop={stop}
            onChange={onStopChange}
            onDelete={() => onDeleteStop(stop.id)}
          />
        ))}
      </div>
    </aside>
  );
}

function StyleControls({
  style,
  onChange,
}: {
  style: EditorStyle;
  onChange: (style: EditorStyle) => void;
}) {
  return (
    <div className="border-t border-slate-200 bg-white p-4">
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Route colour
          </h2>
          <div className="mt-3 flex gap-2">
            {routeColorOptions.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Use ${color} route colour`}
                onClick={() => onChange({ ...style, routeColor: color })}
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

        <label className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Label style
          <select
            value={style.labelStyle}
            onChange={(event) =>
              onChange({
                ...style,
                labelStyle: event.target.value as EditorStyle["labelStyle"],
              })
            }
            className="mt-3 block w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold normal-case tracking-normal text-ink outline-none transition focus:border-route focus:ring-2 focus:ring-route/15"
          >
            <option value="classic">Classic labels</option>
            <option value="minimal">Minimal pins</option>
            <option value="bold">Bold tags</option>
          </select>
        </label>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Canvas background
          </h2>
          <div className="mt-3 flex gap-2">
            {backgroundOptions.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Use ${color} canvas background`}
                onClick={() => onChange({ ...style, canvasBackground: color })}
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

function MapPlaceholder({
  title,
  stops,
  style,
}: {
  title: string;
  stops: TripStop[];
  style: EditorStyle;
}) {
  const labelClass =
    style.labelStyle === "minimal"
      ? "sr-only"
      : style.labelStyle === "bold"
        ? "mt-2 block rounded-md bg-ink px-3 py-1 text-xs font-black text-white shadow-sm"
        : "mt-2 block rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-ink shadow-sm";

  return (
    <div
      className="relative min-h-[520px] overflow-hidden rounded-t-lg border border-slate-200 bg-white shadow-sm lg:min-h-[640px]"
      style={{ backgroundColor: style.canvasBackground }}
    >
      <div className="absolute inset-0 bg-[linear-gradient(#e2e8f0_1px,transparent_1px),linear-gradient(90deg,#e2e8f0_1px,transparent_1px)] bg-[size:34px_34px]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_24%,rgba(249,115,22,0.16),transparent_18%),radial-gradient(circle_at_62%_68%,rgba(15,118,110,0.18),transparent_22%)]" />
      <div
        className="absolute left-[20%] top-[21%] h-[50%] w-[62%] rotate-12 rounded-[48%] border-2 border-dashed"
        style={{ borderColor: style.routeColor }}
      />
      <div
        className="absolute right-[14%] bottom-[19%] h-[30%] w-[36%] -rotate-12 rounded-[48%] border-2 border-dashed"
        style={{ borderColor: style.routeColor }}
      />
      <div className="absolute left-5 top-5 rounded-md border border-slate-200 bg-white/95 px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm backdrop-blur">
        {title || "Untitled trip"}
      </div>
      {stops.map((stop, index) => {
        const positions = [
          "left-[18%] top-[18%]",
          "left-[38%] top-[34%]",
          "left-[52%] top-[49%]",
          "right-[18%] bottom-[24%]",
          "right-[12%] bottom-[14%]",
        ];
        return (
          <div
            key={stop.id}
            className={`absolute text-center ${positions[index % positions.length]}`}
          >
            <div
              className="mx-auto flex size-6 items-center justify-center rounded-full text-xs font-black text-white shadow-[0_0_0_8px_rgba(255,255,255,0.72)]"
              style={{ backgroundColor: style.routeColor }}
            >
              {stop.order}
            </div>
            <span className={labelClass}>{stop.name || "New stop"}</span>
          </div>
        );
      })}
      <div className="absolute bottom-5 left-5 right-5 rounded-lg border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur sm:left-auto sm:w-80">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Travel route preview
        </h2>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          {stops.map((stop) => (
            <span
              key={stop.id}
              className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-600"
            >
              Day {stop.dayNumber}: {stop.name || "New stop"}
            </span>
          ))}
        </div>
        <button
          type="button"
          className="mt-4 w-full rounded-md border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-500 transition hover:border-route hover:text-route"
        >
          Export
        </button>
      </div>
    </div>
  );
}

export function TripPlannerPage() {
  const [trip, setTrip] = useState<SavedTrip>(() => loadSavedTrip());

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(trip));
  }, [trip]);

  const updateStop = (updatedStop: TripStop) => {
    setTrip((currentTrip) => ({
      ...currentTrip,
      stops: currentTrip.stops.map((stop) =>
        stop.id === updatedStop.id ? updatedStop : stop,
      ),
    }));
  };

  const addStop = () => {
    setTrip((currentTrip) => {
      const nextOrder = currentTrip.stops.length + 1;
      return {
        ...currentTrip,
        stops: [
          ...currentTrip.stops,
          {
            id: Date.now(),
            order: nextOrder,
            name: "New place",
            dayNumber: nextOrder,
            notes: "",
          },
        ],
      };
    });
  };

  const deleteStop = (id: number) => {
    setTrip((currentTrip) => ({
      ...currentTrip,
      stops: reorderStops(currentTrip.stops.filter((stop) => stop.id !== id)),
    }));
  };

  return (
    <section className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <StopsPanel
        title={trip.title}
        stops={trip.stops}
        onTitleChange={(title) =>
          setTrip((currentTrip) => ({ ...currentTrip, title }))
        }
        onAddStop={addStop}
        onStopChange={updateStop}
        onDeleteStop={deleteStop}
      />
      <div>
        <MapPlaceholder
          title={trip.title}
          stops={trip.stops}
          style={trip.style}
        />
        <StyleControls
          style={trip.style}
          onChange={(style) =>
            setTrip((currentTrip) => ({ ...currentTrip, style }))
          }
        />
      </div>
    </section>
  );
}
