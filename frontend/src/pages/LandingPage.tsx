import { Link } from "react-router-dom";

type Feature = {
  title: string;
  description: string;
  accent: string;
  icon: "pin" | "palette" | "share";
};

const features: Feature[] = [
  {
    title: "Plan every stop",
    description: "Build your route day by day and keep every place organised.",
    accent: "bg-[#FFE7DA] text-[#FF7A59]",
    icon: "pin",
  },
  {
    title: "Make it your style",
    description:
      "Customise colours, labels, photos, and layouts like a travel canvas.",
    accent: "bg-[#E1F4EE] text-[#4F927C]",
    icon: "palette",
  },
  {
    title: "Share the adventure",
    description:
      "Export a beautiful map for Instagram, Xiaohongshu, or your travel journal.",
    accent: "bg-[#E3F4FD] text-[#3B8DB8]",
    icon: "share",
  },
];

function TravelIcon({ icon }: { icon: Feature["icon"] }) {
  if (icon === "palette") {
    return (
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <path
          d="M12 4.5c-4.4 0-8 3.1-8 7 0 3.5 2.9 6.4 6.7 6.9.9.1 1.4-.6 1.1-1.4-.4-1.1.4-2.1 1.6-2.1h1.1c3.1 0 5.5-2.2 5.5-5 0-3-3.6-5.4-8-5.4Z"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
        <path
          d="M8 10h.1M11 8.5h.1M15 9.2h.1"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2.4"
        />
      </svg>
    );
  }

  if (icon === "share") {
    return (
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <path
          d="M7.5 13.5 16 18M16 6 7.5 10.5M18 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM6 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM18 21.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
      <path
        d="M12 21s6-5.1 6-10.2A6 6 0 0 0 6 10.8C6 15.9 12 21 12 21Z"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
      <path
        d="M12 12.8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function MapPin({ className, label }: { className: string; label: string }) {
  return (
    <div className={`absolute ${className}`}>
      <div className="mx-auto size-4 rounded-full border-2 border-white bg-[#FF7A59] shadow-md" />
      <span className="mt-2 block rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#2F3440] shadow-sm">
        {label}
      </span>
    </div>
  );
}

function HeroPreview() {
  return (
    <div className="relative mx-auto max-w-xl">
      <div className="absolute -left-5 top-10 hidden h-24 w-20 -rotate-6 rounded-[1.5rem] bg-[#FFD978]/45 shadow-sm sm:block" />
      <div className="absolute -right-4 bottom-8 hidden h-28 w-24 rotate-6 rounded-[1.7rem] bg-[#8ECDF0]/35 shadow-sm sm:block" />
      <div className="relative overflow-hidden rounded-[2rem] bg-white p-5 shadow-[0_24px_70px_rgba(111,82,62,0.16)]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-[#FFE8DE] px-4 py-2 text-sm font-extrabold text-[#FF7A59]">
            7-day Portugal trip
          </span>
          <div className="flex gap-2 text-[#FFB84D]" aria-hidden="true">
            <span className="size-2 rounded-full bg-current" />
            <span className="size-2 rounded-full bg-current" />
            <span className="size-2 rounded-full bg-current" />
          </div>
        </div>

        <div className="relative min-h-[420px] overflow-hidden rounded-[1.5rem] bg-[#F8F1E8]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_16%,rgba(255,217,120,0.68),transparent_15%),radial-gradient(circle_at_78%_18%,rgba(142,205,240,0.45),transparent_17%),radial-gradient(circle_at_66%_74%,rgba(127,183,163,0.36),transparent_20%)]" />
          <div className="absolute left-8 top-8 h-12 w-20 rounded-full bg-white/70" />
          <div className="absolute right-10 top-12 size-16 rounded-full bg-[#FFD978]" />
          <div className="absolute right-20 top-16 h-9 w-16 rounded-full bg-white/60" />
          <div className="absolute left-[16%] top-[34%] h-[35%] w-[64%] rotate-6 rounded-[48%] border-[3px] border-dashed border-[#FF7A59]/60" />
          <div className="absolute left-[37%] top-[42%] h-[24%] w-[38%] -rotate-12 rounded-[48%] border-[3px] border-dashed border-[#7FB7A3]/70" />

          <MapPin className="left-[12%] top-[30%]" label="Lisbon" />
          <MapPin className="right-[18%] top-[40%]" label="Porto" />
          <MapPin className="bottom-[24%] left-[34%]" label="Douro Valley" />

          <div className="absolute left-8 bottom-7 w-56 rotate-[-2deg] rounded-[1.25rem] bg-white/95 p-4 shadow-[0_18px_40px_rgba(111,82,62,0.14)]">
            <p className="text-sm font-extrabold text-[#2F3440]">Itinerary</p>
            <div className="mt-3 space-y-2 text-sm text-[#68707D]">
              <p>
                <span className="font-bold text-[#FF7A59]">Day 1</span> · Lisbon
              </p>
              <p>
                <span className="font-bold text-[#7FB7A3]">Day 2</span> · Porto
              </p>
              <p>
                <span className="font-bold text-[#3B8DB8]">Day 3</span> · Douro
                Valley
              </p>
            </div>
          </div>

          <div className="absolute right-7 bottom-9 grid grid-cols-2 gap-2 text-[#2F3440]">
            {[
              { label: "Camera", initials: "CA" },
              { label: "Coffee", initials: "CO" },
              { label: "Hotel", initials: "HO" },
              { label: "Sun", initials: "SU" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex size-11 items-center justify-center rounded-2xl bg-white/90 text-xs font-black shadow-sm"
                aria-label={item.label}
                title={item.label}
              >
                {item.initials}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ feature }: { feature: Feature }) {
  return (
    <article className="rounded-[1.75rem] bg-white p-6 shadow-[0_18px_45px_rgba(111,82,62,0.1)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_55px_rgba(111,82,62,0.14)]">
      <div
        className={`flex size-14 items-center justify-center rounded-2xl ${feature.accent}`}
      >
        <TravelIcon icon={feature.icon} />
      </div>
      <h3 className="mt-6 text-2xl font-black text-[#2F3440]">
        {feature.title}
      </h3>
      <p className="mt-3 leading-7 text-[#68707D]">{feature.description}</p>
    </article>
  );
}

export function LandingPage() {
  return (
    <div className="relative -mx-4 -my-10 overflow-hidden bg-[#FFF9F2] px-4 py-10 text-[#2F3440] sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="pointer-events-none absolute left-8 top-28 size-3 rotate-45 rounded-sm bg-[#FFD978]" />
      <div className="pointer-events-none absolute right-12 top-40 size-4 rounded-full bg-[#8ECDF0]/70" />
      <div className="pointer-events-none absolute bottom-40 left-10 size-5 rounded-full bg-[#7FB7A3]/45" />

      <div className="mx-auto max-w-6xl">
        <section className="grid min-h-[calc(100vh-150px)] gap-14 pb-16 pt-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.22em] text-[#FF7A59]">
              YOUR TRIP, YOUR STORY
            </p>
            <h1 className="mt-5 max-w-3xl text-5xl font-black leading-[1.04] tracking-normal text-[#2F3440] md:text-7xl">
              Plan your next adventure. Make it beautifully yours.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#68707D] md:text-xl">
              Organise your route, design a beautiful travel map, and turn every
              journey into a story worth sharing.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex justify-center rounded-full bg-[#FF7A59] px-7 py-3.5 text-sm font-black text-white shadow-[0_12px_28px_rgba(255,122,89,0.28)] transition hover:-translate-y-0.5 hover:bg-[#F26443] focus:outline-none focus:ring-2 focus:ring-[#FF7A59] focus:ring-offset-2"
              >
                Start planning
              </Link>
              <Link
                to="/trips/demo/planner"
                className="inline-flex justify-center rounded-full bg-white px-7 py-3.5 text-sm font-black text-[#2F3440] shadow-[0_10px_24px_rgba(111,82,62,0.1)] transition hover:-translate-y-0.5 hover:text-[#FF7A59] focus:outline-none focus:ring-2 focus:ring-[#8ECDF0] focus:ring-offset-2"
              >
                Explore a sample trip
              </Link>
            </div>
            <p className="mt-5 text-sm font-bold text-[#68707D]">
              No design skills needed · Easy to edit · Export-ready
            </p>
          </div>

          <HeroPreview />
        </section>

        <section className="pb-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-black uppercase tracking-[0.22em] text-[#FF7A59]">
              Sweet little tools
            </p>
            <h2 className="mt-3 text-3xl font-black text-[#2F3440] md:text-5xl">
              From route idea to travel keepsake.
            </h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <FeatureCard key={feature.title} feature={feature} />
            ))}
          </div>
        </section>

        <footer className="border-t border-[#F0E3D5] py-8">
          <div className="flex flex-col gap-3 text-sm font-bold text-[#68707D] sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[#FF7A59]">JourneySketch</p>
            <p>Made for journeys worth remembering.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
