export function RegisterPage() {
  return (
    <section className="max-w-md">
      <h1 className="text-3xl font-bold">Register</h1>
      <p className="mt-3 text-slate-600">
        Account creation is represented here as a placeholder.
      </p>
      <form className="mt-8 space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Email</span>
          <input
            type="email"
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-route focus:ring-2 focus:ring-teal-100"
            placeholder="you@example.com"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Password</span>
          <input
            type="password"
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-route focus:ring-2 focus:ring-teal-100"
            placeholder="Password"
          />
        </label>
        <button
          type="button"
          className="w-full rounded-md bg-route px-4 py-2 font-semibold text-white"
        >
          Register
        </button>
      </form>
    </section>
  );
}
