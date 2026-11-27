import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaCheckCircle,
  FaLeaf,
  FaSeedling,
  FaStar,
  FaTint,
} from "react-icons/fa";

const features = [
  {
    icon: "🌱",
    title: "Sustainable Farming",
    desc: "Ecological methods focused on biodiversity and soil health.",
    detail: "Crop rotation, organic composting, and cover cropping keep soil rich season after season.",
  },
  {
    icon: "🌾",
    title: "Crop Expertise",
    desc: "Guidance on crop rotation, selection, and cutting-edge agro-techniques.",
    detail: "Seasonal Kharif, Rabi, and Zaid planning empowers growers to maximize yield quality.",
  },
  {
    icon: "🚜",
    title: "Modern Equipment",
    desc: "Access to the latest machinery for increased productivity.",
    detail: "Precision tools reduce manual effort and help smallholder farms scale sustainably.",
  },
  {
    icon: "🤝",
    title: "Community Outreach",
    desc: "Empowering local farmers and sharing agricultural knowledge.",
    detail: "50+ hands-on workshops connecting growers, agronomists, and conscious buyers.",
  },
  {
    icon: "🌻",
    title: "Organic Products",
    desc: "Premium, chemical-free harvest delivered fresh from our fields.",
    detail: "Direct farm-to-table listings on AgriStore preserve freshness and fair farm pricing.",
  },
  {
    icon: "💧",
    title: "Water Conservation",
    desc: "Advanced irrigation practices to preserve water resources.",
    detail: "Smart drip irrigation and mulching cut agricultural water usage by up to 30%.",
  },
];

const milestones = [
  {
    year: "2016",
    title: "The First Seed",
    badge: "Foundation",
    summary:
      "Started with a handful of partner farms focused on soil health, compost enrichment, and zero-middleman local produce.",
    stat: "25 Acres • 12 Farmers",
  },
  {
    year: "2019",
    title: "Water-Smart Farming",
    badge: "Conservation",
    summary:
      "Introduced precision drip irrigation workshops and seasonal crop rotation plans across rural farming clusters.",
    stat: "30% Water Usage Reduced",
  },
  {
    year: "2022",
    title: "Community Workshops",
    badge: "Outreach",
    summary:
      "Expanded training programs for modern farm equipment adoption, organic pest control, and harvest grading.",
    stat: "50+ Community Workshops",
  },
  {
    year: "Today",
    title: "AgriZONE Digital Ecosystem",
    badge: "Direct Marketplace",
    summary:
      "Connecting 200+ partner farmers directly with 5,000+ happy customers through live crop listings on AgriStore.",
    stat: "500+ Acres • 100% Organic Focus",
  },
];

const highlights = [
  "500+ Acres Nurtured",
  "200+ Partner Farmers",
  "10 Years Building Sustainable Agriculture",
  "30% Water Usage Reduced",
  "100% Organic Produce",
  "5,000+ Happy Customers",
  "50+ Community Workshops",
];

const About = () => {
  const [activeMilestoneIdx, setActiveMilestoneIdx] = useState(3);
  const [selectedPillar, setSelectedPillar] = useState(features[0].title);
  const [ecoAcres, setEcoAcres] = useState(10);
  const [promisePointer, setPromisePointer] = useState({ x: 50, y: 50, active: false });

  const activeMilestone = milestones[activeMilestoneIdx] || milestones[0];
  const waterSavedLitres = ecoAcres * 18000; // ~18,000 L saved per acre via 30% drip efficiency
  const familiesFed = ecoAcres * 14;
  const chemicalAvoidedKg = ecoAcres * 22;

  const handlePromiseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPromisePointer({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-lime-100 via-yellow-50 to-white px-4 py-12 sm:px-6 lg:px-8 relative overflow-x-clip">
      {/* Ambient Drifting Orbs */}
      <Motion.div
        aria-hidden="true"
        animate={{ y: [0, -18, 0], x: [0, 12, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-20 -left-24 w-72 h-72 rounded-full bg-lime-300/25 blur-3xl"
      />
      <Motion.div
        aria-hidden="true"
        animate={{ y: [0, 18, 0], x: [0, -12, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-44 -right-24 w-80 h-80 rounded-full bg-yellow-300/25 blur-3xl"
      />

      <div className="relative z-10 max-w-6xl mx-auto space-y-16">
        {/* Hero Header */}
        <Motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-center max-w-3xl mx-auto space-y-6"
        >
          <Motion.span
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-100/90 border border-green-200 text-green-800 text-xs sm:text-sm font-semibold tracking-wide shadow-sm"
          >
            <span className="w-2 h-2 rounded-full bg-green-600 animate-pulse" />
            <FaLeaf className="text-green-700" /> Your Trusted Partner in Modern Agriculture
          </Motion.span>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-green-900 tracking-tight leading-tight">
            Cultivating Growth, Sustainability &amp;{" "}
            <span className="bg-gradient-to-r from-yellow-600 via-amber-500 to-lime-600 bg-clip-text text-transparent">
              Healthy Communities
            </span>
          </h1>

          <p className="text-base sm:text-lg text-gray-700 leading-relaxed">
            At AgriZONE, we bring farmers, technology, and conscious consumers together to build a greener, transparent, and resilient agricultural ecosystem.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
            <Motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/store"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white font-bold shadow-lg hover:shadow-xl transition"
              >
                Explore AgriStore <FaArrowRight className="text-sm" />
              </Link>
            </Motion.div>
            <Motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white border-2 border-green-200 hover:border-yellow-400 text-green-900 font-bold shadow-sm hover:bg-yellow-50/50 transition"
              >
                Connect With Us
              </Link>
            </Motion.div>
          </div>
        </Motion.section>

        {/* Quick Impact Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { value: "500+", label: "Acres Nurtured", icon: "🌱" },
            { value: "200+", label: "Partner Farmers", icon: "👨‍🌾" },
            { value: "30%", label: "Water Usage Reduced", icon: "💧" },
            { value: "5,000+", label: "Happy Customers", icon: "🛒" },
          ].map((stat, idx) => (
            <Motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.06, duration: 0.4 }}
              className="bg-white/95 rounded-2xl p-5 shadow-md hover:shadow-xl border border-green-100 hover:border-yellow-400 transition flex items-center gap-3.5"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-lime-100 to-yellow-100 border border-green-200 flex items-center justify-center text-2xl shrink-0">
                {stat.icon}
              </div>
              <div>
                <div className="text-2xl font-extrabold text-green-900">{stat.value}</div>
                <div className="text-xs font-semibold text-gray-600">{stat.label}</div>
              </div>
            </Motion.div>
          ))}
        </section>

        {/* Unique Feature 1: Interactive 10-Year Growth Timeline */}
        <section className="bg-white/95 backdrop-blur-md rounded-3xl p-6 sm:p-10 shadow-2xl border border-green-100 space-y-7">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-100 border border-yellow-200 text-yellow-800 text-xs font-bold mb-2">
                <FaCalendarAlt /> Interactive Story Timeline
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-green-900">
                10 Years of <span className="text-yellow-600">Sustainable Growth</span>
              </h2>
            </div>

            <div className="inline-flex flex-wrap bg-lime-50 p-1.5 rounded-2xl border border-green-200 gap-1">
              {milestones.map((m, idx) => {
                const active = activeMilestoneIdx === idx;
                return (
                  <button
                    key={m.year}
                    type="button"
                    onClick={() => setActiveMilestoneIdx(idx)}
                    className={`relative px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${active ? "text-white" : "text-green-900 hover:bg-white"
                      }`}
                  >
                    {active && (
                      <Motion.span
                        layoutId="about-timeline-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-green-700 to-green-600 shadow -z-10"
                      />
                    )}
                    <span className="relative z-10">{m.year}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <Motion.div
              key={activeMilestone.year}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="rounded-2xl bg-gradient-to-br from-lime-50 via-yellow-50/60 to-white border border-green-200 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2.5 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-green-700">
                  <span className="px-2.5 py-0.5 rounded-full bg-yellow-300 text-green-950">
                    {activeMilestone.year}
                  </span>
                  <span>{activeMilestone.badge}</span>
                </div>
                <h3 className="text-2xl font-extrabold text-green-900">
                  {activeMilestone.title}
                </h3>
                <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                  {activeMilestone.summary}
                </p>
              </div>

              <div className="bg-green-900 text-white rounded-2xl px-6 py-4 shrink-0 text-center shadow-lg">
                <div className="text-[11px] uppercase tracking-wider text-yellow-300 font-bold">
                  Milestone Highlight
                </div>
                <div className="text-base sm:text-lg font-extrabold mt-1">
                  {activeMilestone.stat}
                </div>
              </div>
            </Motion.div>
          </AnimatePresence>
        </section>

        {/* Core Pillars Grid (Interactive Expandable Detail) */}
        <section aria-label="Core Agricultural Pillars" className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-green-900">
              What Drives <span className="text-yellow-600">AgriZONE</span>
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mt-1">
              Click any pillar to see how we put it into practice across our farming network.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => {
              const isSelected = selectedPillar === feature.title;
              return (
                <Motion.button
                  key={feature.title}
                  type="button"
                  onClick={() => setSelectedPillar(feature.title)}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -5 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.06, duration: 0.4 }}
                  className={`text-left bg-white/95 rounded-3xl p-7 shadow-lg transition-all cursor-pointer border-2 flex flex-col justify-between group ${isSelected
                    ? "border-yellow-400 shadow-2xl ring-2 ring-yellow-200/70"
                    : "border-green-100 hover:border-yellow-400"
                    }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-lime-100 to-yellow-100 border border-green-200 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                        <span role="img" aria-label={feature.title}>
                          {feature.icon}
                        </span>
                      </div>
                      {isSelected && (
                        <span className="px-2.5 py-0.5 rounded-full bg-green-700 text-yellow-300 text-[11px] font-bold">
                          Active Pillar
                        </span>
                      )}
                    </div>

                    <h3 className="text-xl font-bold text-green-900 mb-2 group-hover:text-yellow-600 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                      {feature.desc}
                    </p>
                  </div>

                  <AnimatePresence initial={false}>
                    {isSelected && (
                      <Motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-3 border-t border-green-100 text-xs sm:text-sm text-green-800 font-medium flex items-start gap-2 overflow-hidden"
                      >
                        <FaCheckCircle className="text-green-600 mt-0.5 shrink-0" />
                        <span>{feature.detail}</span>
                      </Motion.div>
                    )}
                  </AnimatePresence>
                </Motion.button>
              );
            })}
          </div>
        </section>

        {/* Unique Feature 2: Eco-Impact & Water Conservation Simulator */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 bg-white/95 rounded-3xl p-6 sm:p-8 shadow-xl border border-green-100 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold">
                <FaTint /> Eco-Impact Simulator
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-green-900">
                Measure Sustainable <span className="text-yellow-600">Farm Impact</span>
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                Slide the cultivated acreage below to see how water-conserving irrigation and organic practices translate into measurable seasonal savings.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <label htmlFor="eco-acres" className="font-bold text-green-900">
                  Cultivated Area
                </label>
                <span className="px-3 py-1 rounded-xl bg-green-100 text-green-900 font-extrabold">
                  {ecoAcres} {ecoAcres === 1 ? "Acre" : "Acres"}
                </span>
              </div>
              <input
                id="eco-acres"
                type="range"
                min="1"
                max="100"
                value={ecoAcres}
                onChange={(e) => setEcoAcres(Number(e.target.value))}
                className="w-full accent-green-700 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-100">
                <div className="text-base sm:text-lg font-extrabold text-blue-900">
                  {waterSavedLitres.toLocaleString("en-IN")} L
                </div>
                <div className="text-[11px] text-blue-700 font-semibold">Water Saved</div>
              </div>
              <div className="p-3 rounded-2xl bg-lime-50 border border-green-100">
                <div className="text-base sm:text-lg font-extrabold text-green-900">
                  {chemicalAvoidedKg} kg
                </div>
                <div className="text-[11px] text-green-700 font-semibold">Zero-Chem Soil</div>
              </div>
              <div className="p-3 rounded-2xl bg-yellow-50 border border-yellow-200">
                <div className="text-base sm:text-lg font-extrabold text-yellow-800">
                  {familiesFed}+
                </div>
                <div className="text-[11px] text-yellow-700 font-semibold">Families Fed</div>
              </div>
            </div>
          </div>

          {/* Interactive Our Promise Banner with Cursor Spotlight */}
          <Motion.div
            onMouseMove={handlePromiseMove}
            onMouseLeave={() => setPromisePointer((prev) => ({ ...prev, active: false }))}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 bg-gradient-to-br from-green-900 via-green-800 to-lime-700 text-white rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden flex flex-col justify-between space-y-6"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-500"
              style={{
                opacity: promisePointer.active ? 1 : 0.3,
                background: `radial-gradient(420px circle at ${promisePointer.x}% ${promisePointer.y}%, rgba(250, 204, 21, 0.16), transparent 70%)`,
              }}
            />

            <div className="relative z-10 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 border border-white/20 text-yellow-300 text-xs font-bold uppercase tracking-wider">
                <FaSeedling /> Our Promise
              </span>
              <blockquote className="text-xl sm:text-2xl lg:text-3xl font-extrabold leading-relaxed">
                “Ethical farming, innovative solutions, and unwavering dedication to a greener, sustainable, and healthier future for all.”
              </blockquote>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-green-950 font-extrabold shadow-lg transition"
              >
                Partner With Us <FaArrowRight className="text-sm" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-bold transition"
              >
                Join AgriZONE
              </Link>
            </div>
          </Motion.div>
        </section>

        {/* Journey in Numbers Strip */}
        <section className="bg-white/95 backdrop-blur-sm rounded-3xl p-8 sm:p-10 shadow-xl border border-green-100 text-center space-y-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-green-900">
              Our Journey in <span className="text-yellow-600">Numbers</span>
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mt-1">
              Milestones built alongside our farming partners and customers.
            </p>
          </div>

          <ul className="flex flex-wrap justify-center gap-3 sm:gap-4">
            {highlights.map((item) => (
              <Motion.li
                key={item}
                whileHover={{ y: -2, scale: 1.03 }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-lime-50/80 border border-green-200 hover:border-yellow-400 text-green-900 font-semibold text-sm sm:text-base shadow-sm transition cursor-default"
              >
                <FaStar className="text-yellow-500 shrink-0" />
                <span>{item}</span>
              </Motion.li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};

export default About;
