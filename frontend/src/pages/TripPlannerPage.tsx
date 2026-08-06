type TripStop = {
  id: number;
  order: number;
  name: string;
  dayNumber: number;
  arrivalTime?: string;
  notes: string;
};

const days = [1, 2, 3, 4, 5];

const tripStops: TripStop[] = [
  {
    id: 1,
    order: 1,
    name: "Christchurch",
    dayNumber: 1,
    arrivalTime: "9:00 AM",
    notes: "Pick up the rental car and walk through the Botanic Gardens.",
  },
  {
    id: 2,
    order: 2,
    name: "Lake Tekapo",
    dayNumber: 2,
    arrivalTime: "1:30 PM",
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
    arrivalTime: "4:00 PM",
    notes: "Base for lake views, food, and the next day drive.",
  },
  {
    id: 5,
    order: 5,
    name: "Milford Sound",
    dayNumber: 5,
    arrivalTime: "11:00 AM",
    notes: "Book a morning cruise and allow extra time for photo stops.",
  },
];

function DaySelector() {
  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Days
        </h2>
        <span className="text-sm text-slate-500">5 day road trip</span>
      </div>
      <div className="mt-3 grid grid-cols-5 gap-2">
        {days.map((day) => (
          <button
            key={day}
            type="button"
            className={`rounded-md border px-3 py-2 text-sm font-semibold transition ${
              day === 1
                ? "border-route bg-route text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-route hover:text-route"
            }`}
          >
            Day {day}
          </button>
        ))}
      </div>
    </div>
  );
}

function StopCard({ stop }: { stop: TripStop }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-sm font-bold text-route">
          {stop.order}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-ink">{stop.name}</h3>
              <p className="mt-1 text-sm text-slate-500">Day {stop.dayNumber}</p>
            </div>
            {stop.arrivalTime ? (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {stop.arrivalTime}
              </span>
            ) : null}
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-600">{stop.notes}</p>
          <button
            type="button"
            className="mt-4 text-sm font-semibold text-red-600 transition hover:text-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

function StopsPanel() {
  return (
    <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-sunset">
          Trip Planner
        </p>
        <h1 className="mt-2 text-2xl font-bold text-ink">
          New Zealand South Island Road Trip
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Christchurch to Milford Sound by car.
        </p>
      </div>

      <div className="mt-6">
        <DaySelector />
      </div>

      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Stops
        </h2>
        <button
          type="button"
          className="rounded-md bg-route px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
        >
          Add Place
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {tripStops.map((stop) => (
          <StopCard key={stop.id} stop={stop} />
        ))}
      </div>
    </aside>
  );
}

function MapPlaceholder() {
  return (
    <div className="relative min-h-[420px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm lg:min-h-[620px]">
      <div className="absolute inset-0 bg-[linear-gradient(#e2e8f0_1px,transparent_1px),linear-gradient(90deg,#e2e8f0_1px,transparent_1px)] bg-[size:34px_34px]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_24%,rgba(249,115,22,0.16),transparent_18%),radial-gradient(circle_at_62%_68%,rgba(15,118,110,0.18),transparent_22%)]" />
      <div className="absolute left-[18%] top-[18%] size-4 rounded-full bg-sunset shadow-[0_0_0_8px_rgba(249,115,22,0.16)]" />
      <div className="absolute left-[38%] top-[34%] size-4 rounded-full bg-route shadow-[0_0_0_8px_rgba(15,118,110,0.16)]" />
      <div className="absolute left-[47%] top-[48%] size-4 rounded-full bg-route shadow-[0_0_0_8px_rgba(15,118,110,0.16)]" />
      <div className="absolute right-[24%] top-[58%] size-4 rounded-full bg-route shadow-[0_0_0_8px_rgba(15,118,110,0.16)]" />
      <div className="absolute right-[14%] bottom-[18%] size-4 rounded-full bg-sunset shadow-[0_0_0_8px_rgba(249,115,22,0.16)]" />
      <div className="absolute left-[20%] top-[21%] h-[50%] w-[62%] rotate-12 rounded-[48%] border-2 border-dashed border-route/50" />
      <div className="absolute right-[14%] bottom-[19%] h-[30%] w-[36%] -rotate-12 rounded-[48%] border-2 border-dashed border-sunset/50" />
      <div className="absolute left-5 top-5 rounded-md border border-slate-200 bg-white/95 px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm backdrop-blur">
        South Island route preview
      </div>
      <div className="absolute bottom-5 left-5 right-5 rounded-lg border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur sm:left-auto sm:w-80">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Route Summary
        </h2>
        <div className="mt-4 grid gap-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Total distance</span>
            <span className="font-semibold text-ink">1,180 km</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Estimated travel time</span>
            <span className="font-semibold text-ink">15 hr 45 min</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Transport mode</span>
            <span className="font-semibold text-ink">Car</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TripPlannerPage() {
  return (
    <section className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <StopsPanel />
      <MapPlaceholder />
    </section>
  );
}
