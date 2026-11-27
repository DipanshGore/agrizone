import { useState } from "react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { FaArrowUp, FaCode, FaLeaf, FaSeedling } from "react-icons/fa";

const tickerItems = [
  "🌱 100% Organic Produce",
  "🚜 Smart Farming Innovation",
  "🌾 Direct Farm-to-Table",
  "💧 Water-Conscious Agriculture",
  "🤝 Empowering Local Farmers",
  "🌻 Fresh Seasonal Harvests",
];

const growthStages = [
  { min: 0, icon: "🌰", label: "Seedling Ready" },
  { min: 1, icon: "🌱", label: "Fresh Sprout" },
  { min: 3, icon: "🌿", label: "Growing Strong" },
  { min: 6, icon: "🌻", label: "Full Bloom" },
  { min: 10, icon: "🌾", label: "Golden Harvest" },
];

const getStage = (count) =>
  [...growthStages].reverse().find((stage) => count >= stage.min) || growthStages[0];

const Footer = () => {
  const [seedsPlanted, setSeedsPlanted] = useState(0);
  const [bursts, setBursts] = useState([]);
  const [pointer, setPointer] = useState({ x: 50, y: 50, active: false });

  const stage = getStage(seedsPlanted);

  const handlePlantSeed = () => {
    const id = Date.now() + Math.random();
    setSeedsPlanted((prev) => prev + 1);
    setBursts((prev) => [...prev.slice(-4), id]);
    setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item !== id));
    }, 900);
  };

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPointer({ x, y, active: true });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setPointer((prev) => ({ ...prev, active: false }))}
      className="mt-auto relative overflow-hidden bg-gradient-to-br from-green-950 via-green-900 to-emerald-950 text-green-100"
    >
      {/* Wave Transition Divider */}
      <div className="w-full overflow-hidden leading-none bg-gradient-to-r from-lime-100/70 via-yellow-50/70 to-white/70">
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="w-full h-10 sm:h-14 block text-green-950 fill-current"
          aria-hidden="true"
        >
          <path d="M0,32 C240,72 480,0 720,28 C960,56 1200,12 1440,36 L1440,72 L0,72 Z" />
        </svg>
      </div>

      {/* Interactive Cursor Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: pointer.active ? 1 : 0.35,
          background: `radial-gradient(460px circle at ${pointer.x}% ${pointer.y}%, rgba(250, 204, 21, 0.14), rgba(132, 204, 22, 0.06) 45%, transparent 75%)`,
        }}
      />

      {/* Ambient Drifting Orbs */}
      <Motion.div
        aria-hidden="true"
        animate={{ x: [0, 24, 0], y: [0, -14, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-14 -left-16 w-64 h-64 rounded-full bg-lime-400/10 blur-3xl"
      />
      <Motion.div
        aria-hidden="true"
        animate={{ x: [0, -24, 0], y: [0, 16, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -bottom-16 -right-12 w-72 h-72 rounded-full bg-yellow-400/10 blur-3xl"
      />

      {/* Infinite Harvest Marquee Strip */}
      <div className="relative z-10 border-y border-white/10 bg-green-950/50 py-2.5 overflow-hidden">
        <Motion.div
          className="flex w-max gap-10 whitespace-nowrap text-xs sm:text-sm font-medium text-green-200/90"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
        >
          {[...tickerItems, ...tickerItems].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-2">
              <span>{item}</span>
              <span className="text-yellow-400/70">•</span>
            </span>
          ))}
        </Motion.div>
      </div>

      {/* Main Footer Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Brand Summary */}
          <div className="lg:col-span-4 text-center lg:text-left space-y-2">
            <div className="inline-flex items-center gap-2.5 font-extrabold text-2xl sm:text-3xl text-white tracking-wide">
              <Motion.span
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              >
                🌾
              </Motion.span>
              <span>
                Agri<span className="text-yellow-400">ZONE</span>
              </span>
            </div>
            <p className="text-sm text-green-200/90 max-w-sm mx-auto lg:mx-0">
              Cultivating innovation, organic harvests, and stronger local farming communities.
            </p>
          </div>

          {/* Interactive Virtual Seed Planter */}
          <div className="lg:col-span-4 flex justify-center">
            <div className="relative bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-5 py-3.5 flex items-center gap-4 shadow-xl">
              <div className="text-left">
                <div className="text-xs uppercase tracking-wider text-yellow-300 font-semibold flex items-center gap-1.5">
                  <FaLeaf className="text-[11px]" /> {stage.label}
                </div>
                <div className="text-sm font-bold text-white">
                  {stage.icon} {seedsPlanted}{" "}
                  <span className="font-normal text-green-200">
                    {seedsPlanted === 1 ? "seed planted" : "seeds planted"}
                  </span>
                </div>
              </div>

              <Motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                onClick={handlePlantSeed}
                className="relative px-4 py-2 rounded-xl bg-gradient-to-r from-yellow-400 to-lime-400 text-green-950 font-extrabold text-xs sm:text-sm shadow-md hover:shadow-yellow-400/30 transition cursor-pointer inline-flex items-center gap-1.5"
              >
                <FaSeedling /> Plant Seed
              </Motion.button>

              {/* Floating +1 Sprout Bursts */}
              <AnimatePresence>
                {bursts.map((id) => (
                  <Motion.span
                    key={id}
                    initial={{ opacity: 1, y: 0, scale: 0.8 }}
                    animate={{ opacity: 0, y: -38, scale: 1.25 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="pointer-events-none absolute -top-2 right-6 text-sm font-extrabold text-yellow-300"
                  >
                    +1 🌱
                  </Motion.span>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Animated Signature Card */}
          <div className="lg:col-span-4 flex justify-center lg:justify-end">
            <Motion.div
              whileHover={{ y: -3 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="relative overflow-hidden rounded-2xl p-[1.5px] bg-gradient-to-r from-yellow-400 via-lime-400 to-emerald-400 shadow-xl"
            >
              <div className="relative bg-green-950/95 rounded-[15px] px-5 py-3.5 flex items-center gap-3.5 overflow-hidden">
                {/* Shimmer Sweep */}
                <Motion.div
                  aria-hidden="true"
                  animate={{ x: ["-120%", "220%"] }}
                  transition={{ duration: 3.6, repeat: Infinity, repeatDelay: 2.2, ease: "easeInOut" }}
                  className="pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12"
                />

                <Motion.span
                  animate={{ rotate: [0, 8, -8, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="p-2.5 rounded-xl bg-gradient-to-br from-yellow-400 to-lime-400 text-green-950 text-base shadow shrink-0"
                >
                  <FaCode />
                </Motion.span>

                <div className="text-left">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-green-300 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse" />
                    Designed &amp; Built by
                  </div>
                  <div className="text-base sm:text-lg font-extrabold bg-gradient-to-r from-yellow-300 via-yellow-400 to-lime-300 bg-clip-text text-transparent">
                    Dipansh Gore
                  </div>
                </div>
              </div>
            </Motion.div>
          </div>
        </div>

        {/* Bottom Copyright & Back-to-Top */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-green-300/90">
          <p>© {new Date().getFullYear()} AgriZONE. All rights reserved.</p>

          <Motion.button
            type="button"
            onClick={scrollToTop}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 hover:bg-yellow-400 hover:text-green-950 border border-white/15 text-green-100 font-semibold transition cursor-pointer"
          >
            Back to Top <FaArrowUp className="text-[11px]" />
          </Motion.button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
