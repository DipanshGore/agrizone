import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion as Motion,
} from "framer-motion";
import {
  FaArrowRight,
  FaCalculator,
  FaCalendarAlt,
  FaCheckCircle,
  FaCloudSun,
  FaLeaf,
  FaPlayCircle,
  FaQuoteLeft,
  FaSeedling,
  FaShoppingBasket,
  FaStar,
  FaTint,
} from "react-icons/fa";
import videoWebm from "../assets/Agriculture.webm";
import videoMp4 from "../assets/Agriculture-hero.mp4";
import videoPoster from "../assets/Agriculture-poster.jpg";
import Footer from "../components/Footer";
import { getRole, getToken } from "../utils/auth";

const VALID_ROLES = ["farmer", "customer", "admin"];

const heroMetrics = [
  { value: "1,000+", label: "Farmers & Buyers" },
  { value: "100%", label: "Direct Marketplace" },
  { value: "3 Seasons", label: "Crop Advisory" },
];

const seasonalGuides = {
  kharif: {
    name: "Monsoon",
    window: "June – October",
    water: "Moderate – High",
    tip: "Ideal for rain-fed and moisture-loving crops. Focus on drainage and timely weeding.",
    crops: [
      { name: "Organic Basmati Rice", pricePerKg: 72, yieldKgPerAcre: 1600, demand: "High" },
      { name: "Turmeric (Haldi)", pricePerKg: 115, yieldKgPerAcre: 1400, demand: "Rising" },
      { name: "Soybean", pricePerKg: 54, yieldKgPerAcre: 1100, demand: "Steady" },
    ],
  },
  rabi: {
    name: "Winter",
    window: "November – March",
    water: "Low – Moderate",
    tip: "Cool, dry weather boosts grain quality and shelf life. Drip irrigation maximizes yield.",
    crops: [
      { name: "Sharbati Wheat", pricePerKg: 38, yieldKgPerAcre: 1900, demand: "High" },
      { name: "Red Onion", pricePerKg: 34, yieldKgPerAcre: 6500, demand: "High" },
      { name: "Chickpea (Chana)", pricePerKg: 68, yieldKgPerAcre: 950, demand: "Rising" },
    ],
  },
  zaid: {
    name: "Summer",
    window: "March – June",
    water: "Moderate",
    tip: "Fast-maturing summer produce brings strong seasonal margins with mulching support.",
    crops: [
      { name: "Watermelon", pricePerKg: 24, yieldKgPerAcre: 9000, demand: "High" },
      { name: "Green Moong", pricePerKg: 88, yieldKgPerAcre: 650, demand: "Rising" },
      { name: "Sweet Corn", pricePerKg: 42, yieldKgPerAcre: 3200, demand: "Steady" },
    ],
  },
};

const journeys = {
  farmer: {
    label: "For Farmers",
    icon: FaSeedling,
    steps: [
      {
        step: "01",
        title: "Create & Verify Farm Profile",
        desc: "Register as a farmer, add your location and contact details, and get approved.",
      },
      {
        step: "02",
        title: "Publish Fresh Crop Listings",
        desc: "Upload crop photos, available weight in kg, category, and direct farm pricing.",
      },
      {
        step: "03",
        title: "Connect Directly with Buyers",
        desc: "Showcase harvests on AgriStore without middlemen and manage stock anytime.",
      },
    ],
  },
  customer: {
    label: "For Customers",
    icon: FaShoppingBasket,
    steps: [
      {
        step: "01",
        title: "Join the Community",
        desc: "Sign up as a customer with your delivery address and get quick admin approval.",
      },
      {
        step: "02",
        title: "Browse Live AgriStore Harvests",
        desc: "Search by crop name, filter by category, and view farm origins transparently.",
      },
      {
        step: "03",
        title: "Build Your Fresh Basket",
        desc: "Add seasonal produce directly from local growers within available stock limits.",
      },
    ],
  },
};

const features = [
  {
    title: "Reliable Farm Equipment",
    description:
      "High-quality agricultural machinery insights and support designed to boost your farm’s productivity and efficiency.",
    icon: "🚜",
    link: "/about",
    cta: "Learn more",
  },
  {
    title: "Fresh & Organic Produce",
    description:
      "Connect directly with verified local farmers for fresh, organic, and seasonal produce in AgriStore.",
    icon: "🥦",
    link: "/store",
    cta: "Browse AgriStore",
  },
  {
    title: "Expert Agricultural Advice",
    description:
      "Reach out for farming tips, crop planning assistance, and sustainable agriculture consultation.",
    icon: "🌱",
    link: "/contact",
    cta: "Talk to us",
  },
  {
    title: "Sustainable Farming Solutions",
    description:
      "Promoting eco-friendly, water-conscious farming methods to protect our soil and planet for future generations.",
    icon: "🌍",
    link: "/about",
    cta: "Our approach",
  },
];

const usps = [
  "Trusted by 1,000+ farmers and conscious customers",
  "Direct farmer-to-customer crop marketplace",
  "Eco-conscious and water-saving farming practices",
  "Dedicated support and agricultural guidance",
];

const testimonials = [
  {
    name: "Dipansh Gore",
    role: "Farmer",
    quote:
      "Agrizone helped me modernize my workflow and reach buyers directly while cutting down unnecessary costs. Highly recommend!",
    rating: 5,
  },
  {
    name: "Subhani Shaikh",
    role: "Customer",
    quote:
      "The freshest vegetables and grains I've ever received! Supporting local farmers through Agrizone feels meaningful.",
    rating: 4,
  },
  {
    name: "Shivanand Birajdar",
    role: "Agricultural Expert",
    quote:
      "Their commitment to sustainable practices and empowering smallholder farmers is truly a game-changer in modern agriculture.",
    rating: 5,
  },
];

const videos = [
  {
    title: "How can you make 1cr/year with farming? | BharatAgri Co-founders Interview",
    url: "https://www.youtube.com/embed/nNP4o1wE6Vo",
    description:
      "Explore modern farming practices and technology-driven ways to boost productivity.",
  },
  {
    title: "2 Acres to 1.5 Lakh/month: Transforming Small Farms | AgriTalk by Abhinav Roy",
    url: "https://www.youtube.com/embed/NbavN0ZnQmo",
    description:
      "Discover innovative agricultural methods to grow small-farm output sustainably.",
  },
  {
    title: "Moringa farming🌿 : How this Maharashtra Farmer Made Crores from drumsticks",
    url: "https://www.youtube.com/embed/eEvVRNlEf_E",
    description:
      "Learn practical strategies for crop selection, market timing, and management.",
  },
];

const Home = () => {
  const token = getToken();
  const role = getRole();
  const isLoggedIn = Boolean(token && VALID_ROLES.includes(role));

  const videoRef = useRef(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [seasonKey, setSeasonKey] = useState("kharif");
  const [selectedCropIdx, setSelectedCropIdx] = useState(0);
  const [acres, setAcres] = useState(2);
  const [journeyRole, setJourneyRole] = useState("farmer");

  const activeSeason = seasonalGuides[seasonKey];
  const activeCrop = activeSeason.crops[selectedCropIdx] || activeSeason.crops[0];
  const estimatedYield = acres * activeCrop.yieldKgPerAcre;
  const estimatedRevenue = estimatedYield * activeCrop.pricePerKg;
  const activeJourney = journeys[journeyRole];

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.defaultMuted = true;
    el.muted = true;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => setVideoPlaying(false));
    }
  }, []);

  const handleSeasonChange = (key) => {
    setSeasonKey(key);
    setSelectedCropIdx(0);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-900 bg-gradient-to-tr from-lime-100 via-yellow-50 to-white relative overflow-x-clip">
      {/* Ambient Floating Background Orbs */}
      <Motion.div
        aria-hidden="true"
        animate={{ y: [0, -18, 0], x: [0, 12, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-20 -left-24 w-72 h-72 rounded-full bg-lime-300/25 blur-3xl"
      />
      <Motion.div
        aria-hidden="true"
        animate={{ y: [0, 20, 0], x: [0, -14, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-40 -right-24 w-80 h-80 rounded-full bg-yellow-300/25 blur-3xl"
      />

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <Motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="lg:col-span-6 text-center lg:text-left space-y-6"
          >
            <Motion.span
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-100/90 border border-green-200 text-green-800 text-xs sm:text-sm font-semibold tracking-wide shadow-sm"
            >
              <span className="w-2 h-2 rounded-full bg-green-600 animate-pulse" />
              <FaLeaf className="text-green-700" /> Farm-to-Table Innovation
            </Motion.span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-green-900">
              Empowering Farmers &amp; Customers{" "}
              <span className="bg-gradient-to-r from-yellow-600 via-amber-500 to-lime-600 bg-clip-text text-transparent">
                with Innovation
              </span>
            </h1>

            <p className="text-base sm:text-lg text-gray-700 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              AgriZONE connects farmers directly with customers—bringing fresh, organic produce, seasonal crop insights, and sustainable growth into one unified platform.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-1">
              <Motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                {isLoggedIn ? (
                  <Link
                    to={`/${role}-dashboard`}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white font-bold shadow-lg hover:shadow-xl transition"
                  >
                    Go to Dashboard <FaArrowRight className="text-sm" />
                  </Link>
                ) : (
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white font-bold shadow-lg hover:shadow-xl transition"
                  >
                    Get Started <FaArrowRight className="text-sm" />
                  </Link>
                )}
              </Motion.div>

              <Motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/store"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-green-950 font-bold shadow-md hover:shadow-lg transition"
                >
                  Explore AgriStore
                </Link>
              </Motion.div>
            </div>

            {/* Hero Metric Strip */}
            <div className="grid grid-cols-3 gap-3 pt-4 max-w-md mx-auto lg:mx-0">
              {heroMetrics.map((metric, idx) => (
                <Motion.div
                  key={metric.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + idx * 0.08, duration: 0.4 }}
                  className="bg-white/80 backdrop-blur-sm border border-green-100 rounded-2xl p-3 shadow-sm text-center lg:text-left"
                >
                  <div className="text-lg sm:text-xl font-extrabold text-green-900">
                    {metric.value}
                  </div>
                  <div className="text-[11px] sm:text-xs text-gray-600 font-medium">
                    {metric.label}
                  </div>
                </Motion.div>
              ))}
            </div>
          </Motion.div>

          {/* Hero Video Frame */}
          <Motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="lg:col-span-6 w-full relative"
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-green-950 aspect-video max-w-xl mx-auto">
              <video
                ref={videoRef}
                poster={videoPoster}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                onPlaying={() => setVideoPlaying(true)}
                onPause={() => setVideoPlaying(false)}
                className="w-full h-full object-cover"
              >
                <source src={videoWebm} type="video/webm" />
                <source src={videoMp4} type="video/mp4" />
              </video>
              {!videoPlaying && (
                <button
                  type="button"
                  aria-label="Play farm video"
                  onClick={() => {
                    const el = videoRef.current;
                    if (!el) return;
                    el.muted = true;
                    el.play().catch(() => {});
                  }}
                  className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-green-950/75 hover:bg-green-900/90 text-yellow-400 flex items-center justify-center shadow-xl border border-white/25 transition cursor-pointer"
                >
                  <FaPlayCircle className="text-3xl" />
                </button>
              )}
              <Motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-yellow-400 text-green-950 px-3.5 py-1.5 rounded-full text-xs font-extrabold shadow-lg flex items-center gap-1.5"
              >
                <span>🌱</span> 100% Organic Focus
              </Motion.div>

              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-auto bg-green-950/80 backdrop-blur-sm text-white px-4 py-2 rounded-2xl border border-white/15 flex items-center gap-2.5 text-xs sm:text-sm">
                <span className="text-yellow-400 text-base">🌾</span>
                <span className="font-medium">
                  Connecting local farms directly to your doorstep
                </span>
              </div>
            </div>
          </Motion.div>
        </div>
      </section>

      {/* Unique Feature: Interactive Seasonal Crop Planner & Harvest Estimator */}
      <section className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <Motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
          className="bg-white/95 backdrop-blur-md rounded-3xl p-6 sm:p-10 shadow-2xl border border-green-100"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-100 border border-yellow-200 text-yellow-800 text-xs font-bold mb-2">
                <FaCloudSun /> Interactive Farm Planner
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-green-900">
                Seasonal Crop Guide &amp;{" "}
                <span className="text-yellow-600">Harvest Estimator</span>
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Explore seasonal crops and estimate potential harvest value before listing on AgriStore.
              </p>
            </div>

            {/* Season Selector Pills */}
            <div className="flex flex-wrap gap-2">
              {Object.entries(seasonalGuides).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSeasonChange(key)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
                    seasonKey === key
                      ? "bg-green-700 text-white border-green-700 shadow-md"
                      : "bg-lime-50/70 text-green-900 border-green-200 hover:border-yellow-400"
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <Motion.div
              key={seasonKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
            >
              {/* Left: Crop Recommendations */}
              <div className="lg:col-span-7 bg-gradient-to-br from-lime-50 to-yellow-50/60 rounded-2xl p-5 sm:p-6 border border-green-100 flex flex-col justify-between space-y-5">
                <div className="flex flex-wrap gap-3 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-green-200 text-green-900">
                    <FaCalendarAlt className="text-yellow-600" /> Sowing: {activeSeason.window}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-green-200 text-green-900">
                    <FaTint className="text-blue-600" /> Water: {activeSeason.water}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs uppercase tracking-wider font-bold text-green-800">
                    Select a crop to estimate
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {activeSeason.crops.map((crop, idx) => {
                      const active = selectedCropIdx === idx;
                      return (
                        <button
                          key={crop.name}
                          type="button"
                          onClick={() => setSelectedCropIdx(idx)}
                          className={`text-left p-3.5 rounded-2xl border-2 transition cursor-pointer ${
                            active
                              ? "bg-green-800 text-white border-green-800 shadow-lg"
                              : "bg-white text-green-900 border-green-200 hover:border-yellow-400"
                          }`}
                        >
                          <div className="font-bold text-sm">{crop.name}</div>
                          <div
                            className={`text-xs mt-1 ${
                              active ? "text-yellow-300" : "text-green-700"
                            }`}
                          >
                            ~₹{crop.pricePerKg}/kg • {crop.demand} Demand
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-gray-700 bg-white/80 rounded-xl p-3.5 border border-green-100">
                  💡 <span className="font-semibold text-green-900">Agronomy Tip:</span>{" "}
                  {activeSeason.tip}
                </p>
              </div>

              {/* Right: Live Revenue & Yield Estimator */}
              <div className="lg:col-span-5 bg-gradient-to-br from-green-900 via-green-800 to-lime-700 text-white rounded-2xl p-6 flex flex-col justify-between space-y-5 relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-yellow-400/15 blur-xl pointer-events-none" />

                <div className="relative z-10 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-yellow-300">
                      <FaCalculator /> Harvest Projection
                    </span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/15 text-green-100">
                      {activeCrop.name}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <label htmlFor="acre-range" className="text-green-100 font-medium">
                        Cultivation Area
                      </label>
                      <span className="font-extrabold text-yellow-300 text-base">
                        {acres} {acres === 1 ? "Acre" : "Acres"}
                      </span>
                    </div>
                    <input
                      id="acre-range"
                      type="range"
                      min="1"
                      max="25"
                      value={acres}
                      onChange={(e) => setAcres(Number(e.target.value))}
                      className="w-full accent-yellow-400 cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="bg-white/10 rounded-xl p-3.5 border border-white/15">
                      <div className="text-[11px] uppercase tracking-wider text-green-200">
                        Est. Yield
                      </div>
                      <div className="text-lg sm:text-xl font-extrabold text-white mt-0.5">
                        {estimatedYield.toLocaleString("en-IN")} kg
                      </div>
                    </div>
                    <div className="bg-white/10 rounded-xl p-3.5 border border-white/15">
                      <div className="text-[11px] uppercase tracking-wider text-green-200">
                        Est. Market Value
                      </div>
                      <div className="text-lg sm:text-xl font-extrabold text-yellow-300 mt-0.5">
                        ₹{estimatedRevenue.toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>
                </div>

                <Link
                  to={isLoggedIn && role === "farmer" ? "/farmer-dashboard" : "/register"}
                  className="relative z-10 w-full py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-green-950 font-extrabold text-sm text-center transition inline-flex items-center justify-center gap-2 shadow-md"
                >
                  Start Selling Your Harvest <FaArrowRight className="text-xs" />
                </Link>
              </div>
            </Motion.div>
          </AnimatePresence>
        </Motion.div>
      </section>

      {/* Interactive Journey Switcher (Farmers vs Customers) */}
      <section className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-green-900">
              How <span className="text-yellow-600">AgriZONE</span> Works
            </h2>
            <p className="text-gray-600 text-sm sm:text-base mt-1">
              Switch perspectives to see how we serve both growers and buyers.
            </p>
          </div>

          <div className="inline-flex bg-white p-1.5 rounded-2xl border border-green-200 shadow-sm self-start">
            {Object.entries(journeys).map(([key, item]) => {
              const Icon = item.icon;
              const active = journeyRole === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setJourneyRole(key)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition cursor-pointer ${
                    active
                      ? "bg-green-700 text-white shadow"
                      : "text-green-800 hover:bg-lime-50"
                  }`}
                >
                  <Icon className="text-xs" /> {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <Motion.div
            key={journeyRole}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {activeJourney.steps.map((item) => (
              <div
                key={item.step}
                className="bg-white/95 rounded-3xl p-7 shadow-lg border border-green-100 hover:border-yellow-400 transition relative overflow-hidden group"
              >
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-yellow-400 to-lime-400 text-green-950 font-extrabold text-sm shadow mb-4 group-hover:scale-105 transition-transform">
                  {item.step}
                </span>
                <h3 className="text-xl font-bold text-green-900 mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </Motion.div>
        </AnimatePresence>
      </section>

      {/* Mission & Why Choose Us Banner */}
      <section className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-br from-green-900 via-green-800 to-lime-700 text-white rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-yellow-400/15 blur-xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-12 w-52 h-52 rounded-full bg-lime-300/15 blur-xl pointer-events-none" />

          <div className="lg:col-span-6 relative z-10 space-y-4">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white/15 border border-white/20 text-yellow-300 text-xs font-semibold uppercase tracking-wider">
              Our Mission
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-snug">
              Nurturing Sustainable Agriculture for Everyone
            </h2>
            <p className="text-green-100 text-sm sm:text-base leading-relaxed">
              At AgriZONE, we empower farmers and consumers alike through transparent pricing, modern agricultural technology, and a shared commitment to nourishing our planet.
            </p>
          </div>

          <div className="lg:col-span-6 relative z-10 bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/15 space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-yellow-300">
              Why Choose AgriZONE?
            </h3>
            <ul className="space-y-2.5 text-sm sm:text-base text-green-50">
              {usps.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <FaCheckCircle className="text-yellow-400 mt-1 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </Motion.div>
      </section>

      {/* Key Services & Products */}
      <section
        className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12"
        aria-label="Key Services and Products"
      >
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-green-900">
            Key Services &amp; <span className="text-yellow-600">Products</span>
          </h2>
          <p className="text-gray-600 text-sm sm:text-base mt-2">
            Everything farmers and customers need to grow, trade, and thrive together.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ title, description, icon, link, cta }, idx) => (
            <Motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -6 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.06, duration: 0.45 }}
            >
              <Link
                to={link}
                className="h-full bg-white/95 rounded-3xl p-7 shadow-lg border border-green-100 hover:border-yellow-400 hover:shadow-xl transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-lime-100 to-yellow-100 border border-green-200 flex items-center justify-center text-3xl mb-5 group-hover:scale-110 transition-transform">
                    {icon}
                  </div>
                  <h3 className="text-xl font-bold text-green-900 mb-2 group-hover:text-yellow-600 transition-colors">
                    {title}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {description}
                  </p>
                </div>

                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-green-700 group-hover:text-yellow-600 transition-colors">
                  {cta} <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            </Motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-green-900">
            Community <span className="text-yellow-600">Voices</span>
          </h2>
          <p className="text-gray-600 text-sm sm:text-base mt-2">
            Hear from farmers, buyers, and experts growing with AgriZONE.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map(({ name, role: personRole, quote, rating }, idx) => (
            <Motion.blockquote
              key={name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.08, duration: 0.45 }}
              className="bg-white/95 rounded-3xl p-7 shadow-lg border border-green-100 hover:border-yellow-400 transition flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <FaQuoteLeft className="text-2xl text-yellow-500" />
                <p className="text-gray-700 italic leading-relaxed text-sm sm:text-base">
                  “{quote}”
                </p>
              </div>

              <div className="pt-4 border-t border-green-100 flex items-center justify-between gap-3">
                <footer>
                  <div className="font-bold text-green-900">{name}</div>
                  <div className="text-xs text-green-700 font-medium">{personRole}</div>
                </footer>
                <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
                  {[...Array(5)].map((_, i) => (
                    <FaStar
                      key={i}
                      className={i < rating ? "text-yellow-400 text-sm" : "text-gray-300 text-sm"}
                    />
                  ))}
                </div>
              </div>
            </Motion.blockquote>
          ))}
        </div>
      </section>

      {/* Farming Videos */}
      <section
        className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-16"
        aria-label="Farming related videos"
      >
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-100 border border-yellow-200 text-yellow-800 text-xs font-semibold mb-3">
            <FaPlayCircle /> Knowledge Hub
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-green-900">
            Farming <span className="text-yellow-600">Stories &amp; Guides</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {videos.map(({ title, url, description }, idx) => (
            <Motion.article
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.08, duration: 0.45 }}
              className="bg-white/95 rounded-3xl p-5 shadow-lg hover:shadow-xl transition border border-green-100 hover:border-yellow-400 flex flex-col"
            >
              <div className="aspect-video w-full mb-4 rounded-2xl overflow-hidden shadow-sm bg-gray-900">
                <iframe
                  src={url}
                  title={title}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
              <h3 className="text-lg font-bold text-green-900 mb-2 line-clamp-2">
                {title}
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">{description}</p>
            </Motion.article>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
