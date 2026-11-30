import { useEffect, useState } from "react";
import { motion as Motion } from "framer-motion";

const STATUS_MESSAGES = [
  "Cultivating fresh farm connections",
  "Sourcing organic harvests for you",
  "Preparing your AgriZONE workspace",
];

const GROWTH_STAGES = [
  { icon: "🌱", label: "Seed" },
  { icon: "🌿", label: "Sprout" },
  { icon: "🌾", label: "Harvest" },
];

/**
 * Branded route/page loading screen shown during lazy route transitions and refreshes.
 */
const PageLoader = ({ message }) => {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % STATUS_MESSAGES.length);
    }, 1100);
    return () => clearInterval(id);
  }, []);

  const activeMessage = message || STATUS_MESSAGES[stepIndex];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading AgriZONE"
      className="relative min-h-[75vh] w-full flex items-center justify-center overflow-hidden bg-gradient-to-tr from-lime-100 via-yellow-50 to-white px-4 py-12"
    >
      {/* Ambient floating meadow & sunlight orbs */}
      <Motion.div
        aria-hidden="true"
        animate={{ y: [0, -18, 0], x: [0, 14, 0], scale: [1, 1.06, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-10 left-[12%] w-64 h-64 rounded-full bg-lime-300/30 blur-3xl"
      />
      <Motion.div
        aria-hidden="true"
        animate={{ y: [0, 20, 0], x: [0, -16, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-10 right-[12%] w-72 h-72 rounded-full bg-yellow-300/35 blur-3xl"
      />

      {/* Glassmorphic Loader Card */}
      <Motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="relative z-10 w-full max-w-sm rounded-3xl bg-white/80 backdrop-blur-xl border border-green-100/90 shadow-2xl px-8 py-9 flex flex-col items-center text-center"
      >
        {/* Multi-layered Botanical Orbit Emblem */}
        <div className="relative w-32 h-32 flex items-center justify-center mb-6">
          {/* Expanding soft aura rings */}
          <span className="agri-ripple-ring absolute inset-2 rounded-full border-2 border-lime-400/50" />
          <span className="agri-ripple-ring agri-ripple-delay absolute inset-2 rounded-full border-2 border-yellow-400/50" />

          {/* Outer dashed orbit with orbiting sun & leaf satellites */}
          <div className="agri-orbit-cw absolute inset-0 rounded-full border border-dashed border-green-500/45">
            <span
              aria-hidden="true"
              className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-yellow-400 shadow-md shadow-yellow-400/60 ring-2 ring-white"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-lime-500 shadow-md shadow-lime-500/50 ring-2 ring-white"
            />
          </div>

          {/* Inner counter-rotating conic halo */}
          <div className="agri-orbit-ccw absolute inset-3 rounded-full p-[2.5px] bg-[conic-gradient(from_0deg,#15803d,#84cc16,#facc15,transparent_65%)]">
            <div className="w-full h-full rounded-full bg-gradient-to-br from-emerald-50 to-yellow-50" />
          </div>

          {/* Floating dewdrop sparkles */}
          <span
            aria-hidden="true"
            className="agri-sparkle-float absolute -top-1 right-3 text-xs select-none"
          >
            ✨
          </span>
          <span
            aria-hidden="true"
            className="agri-sparkle-float agri-sparkle-delay absolute bottom-2 left-1 text-xs select-none"
          >
            🍃
          </span>

          {/* Central Growing Sprout & Sun SVG Badge */}
          <div className="relative z-10 w-20 h-20 rounded-2xl bg-gradient-to-br from-green-800 via-green-700 to-lime-600 shadow-xl shadow-green-900/25 border border-white/40 flex items-center justify-center overflow-hidden">
            <div className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-yellow-300/35 blur-sm" />
            <svg
              viewBox="0 0 64 64"
              className="w-12 h-12 drop-shadow-sm"
              aria-hidden="true"
            >
              {/* Warm Sun */}
              <circle
                cx="46"
                cy="18"
                r="7"
                fill="#facc15"
                className="agri-sun-pulse origin-center"
              />
              {/* Soil Mound */}
              <path
                d="M14 50 C22 44, 42 44, 50 50 Z"
                fill="#fde047"
                fillOpacity="0.9"
              />
              {/* Animated Sprout Stem & Leaves */}
              <g className="agri-sprout-sway origin-[32px_48px]">
                <path
                  d="M32 47 C32 37, 32 30, 32 23"
                  stroke="#ffffff"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M32 33 C23 33, 18 27, 20 20 C26 20, 32 25, 32 33 Z"
                  fill="#bef264"
                />
                <path
                  d="M32 28 C41 28, 46 22, 44 15 C38 15, 32 20, 32 28 Z"
                  fill="#fef08a"
                />
              </g>
            </svg>
          </div>
        </div>

        {/* Brand Wordmark */}
        <div className="text-2xl font-extrabold tracking-tight text-green-900 flex items-center gap-1">
          <span>Agri</span>
          <span className="bg-gradient-to-r from-amber-500 via-yellow-500 to-lime-600 bg-clip-text text-transparent">
            ZONE
          </span>
        </div>

        {/* Dynamic Status Message */}
        <Motion.p
          key={activeMessage}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-1.5 text-sm font-medium text-green-800/85 min-h-[20px]"
        >
          {activeMessage}
          <span className="animate-typing-dots" />
        </Motion.p>

        {/* Smooth Shimmer Progress Track */}
        <div className="mt-5 w-full h-2 rounded-full bg-green-100 overflow-hidden shadow-inner p-[1px]">
          <div className="agri-loader-bar h-full w-1/2 rounded-full bg-gradient-to-r from-green-600 via-lime-500 to-yellow-400" />
        </div>

        {/* Growth Stage Pills */}
        <div className="mt-5 flex items-center justify-center gap-2">
          {GROWTH_STAGES.map((stage, idx) => {
            const isActive = idx === stepIndex;
            return (
              <span
                key={stage.label}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all duration-300 border ${
                  isActive
                    ? "bg-green-700 text-white border-green-700 shadow-sm scale-105"
                    : "bg-green-50/90 text-green-800/70 border-green-200/80"
                }`}
              >
                <span>{stage.icon}</span>
                <span>{stage.label}</span>
              </span>
            );
          })}
        </div>
      </Motion.div>
    </div>
  );
};

export default PageLoader;
