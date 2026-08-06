import { Link } from "react-router-dom";

export function DashboardPage() {
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="mt-2 text-slate-600">Your trips will appear here.</p>
        </div>
        <Link
          to="/trips/demo/planner"
          className="rounded-md bg-route px-4 py-2 text-sm font-semibold text-white"
        >
          Open planner
        </Link>
      </div>
      <div className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
        No trips yet.
      </div>
    </section>
  );
}
