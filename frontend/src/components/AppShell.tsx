import { NavLink, Outlet, useLocation } from "react-router-dom";

const navItems = [
  { label: "Home", to: "/" },
  { label: "Create Map", to: "/editor", primary: true },
  { label: "Demo", to: "/demo" },
];

function LogoMark() {
  return (
    <span className="flex size-9 items-center justify-center rounded-full bg-[#FFE8DE] text-[#FF7A59] shadow-sm">
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path
          d="M4 11.5 20 4l-5.8 16-3-6.8L4 11.5Z"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.9"
        />
        <path
          d="m11.2 13.2 4.5-4.5"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.9"
        />
      </svg>
    </span>
  );
}

export function AppShell() {
  const location = useLocation();
  const isEditorRoute =
    location.pathname === "/editor" ||
    location.pathname === "/demo" ||
    location.pathname.includes("/planner");

  return (
    <div className="min-h-screen bg-[#FFF9F2] text-ink">
      <header className="border-b border-[#F0E3D5] bg-[#FFF9F2]/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <NavLink
            to="/"
            className="flex items-center gap-2 text-xl font-black text-[#2F3440]"
          >
            <LogoMark />
            <span>JourneySketch</span>
          </NavLink>
          <div className="flex flex-wrap justify-end gap-2 text-sm font-bold">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  item.primary
                    ? "rounded-full bg-[#FF7A59] px-4 py-2 text-white shadow-sm transition hover:bg-[#F26443]"
                    : isActive
                      ? "rounded-full px-3 py-2 text-[#FF7A59]"
                      : "rounded-full px-3 py-2 text-[#68707D] transition hover:bg-white hover:text-[#FF7A59]"
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>
      <main
        className={`mx-auto w-full px-4 py-6 sm:px-6 ${
          isEditorRoute ? "max-w-[1600px]" : "max-w-6xl lg:px-8"
        }`}
      >
        <Outlet />
      </main>
    </div>
  );
}
