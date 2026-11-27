import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import {
  FaArrowRight,
  FaCheckCircle,
  FaEdit,
  FaEnvelope,
  FaHeart,
  FaLeaf,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaRegHeart,
  FaSave,
  FaShoppingBasket,
  FaSignOutAlt,
  FaStore,
  FaTimes,
  FaUser,
  FaWallet,
} from "react-icons/fa";
import api, { getErrorMessage, getImageUrl } from "../utils/api";
import { clearAuth, getToken } from "../utils/auth";

const FAVORITES_KEY = "agrizone_customer_favorites";

const loadFavorites = () => {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "CU";

const tabs = [
  { key: "picks", label: "Fresh Picks", icon: FaLeaf },
  { key: "saved", label: "Saved Crops", icon: FaHeart },
  { key: "profile", label: "Delivery & Profile", icon: FaUser },
];

export default function CustomerDashboard() {
  const [user, setUser] = useState(null);
  const [crops, setCrops] = useState([]);
  const [favorites, setFavorites] = useState(loadFavorites);
  const [activeTab, setActiveTab] = useState("picks");
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    contact: "",
    address: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [household, setHousehold] = useState("3-4");
  const [weeklyBudget, setWeeklyBudget] = useState(1500);
  const navigate = useNavigate();

  useEffect(() => {
    const token = getToken();
    if (!token) {
      navigate("/login");
      return;
    }

    let cancelled = false;

    Promise.all([
      api.get("/customer/me"),
      api.get("/crops").catch(() => ({ data: [] })),
    ])
      .then(([profileRes, cropsRes]) => {
        if (cancelled) return;
        const data = profileRes.data;
        setUser(data);
        setFormData({
          name: data.name || "",
          email: data.email || "",
          contact: data.contact || "",
          address: data.address || "",
        });
        setCrops(Array.isArray(cropsRes.data) ? cropsRes.data : []);
      })
      .catch(() => {
        if (cancelled) return;
        clearAuth();
        navigate("/login");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // ignore storage quota errors
    }
  }, [favorites]);

  const handleLogout = () => {
    clearAuth();
    navigate("/login");
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await api.put("/customer/me", formData);
      setUser(res.data);
      setEditMode(false);
      setFeedback({ type: "success", text: "Delivery profile updated successfully!" });
    } catch (err) {
      setFeedback({
        type: "error",
        text: getErrorMessage(err, "Failed to update profile."),
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleFavorite = (cropId) => {
    setFavorites((prev) =>
      prev.includes(cropId) ? prev.filter((id) => id !== cropId) : [...prev, cropId]
    );
  };

  const inStockCrops = useMemo(
    () => crops.filter((crop) => Number(crop.quantity) > 0),
    [crops]
  );

  const savedCrops = useMemo(
    () => crops.filter((crop) => favorites.includes(crop._id)),
    [crops, favorites]
  );

  const profileFieldsCompleted = useMemo(() => {
    if (!user) return 0;
    return [user.name, user.email, user.contact, user.address].filter((v) =>
      Boolean(v?.trim())
    ).length;
  }, [user]);

  const readinessPct = Math.round((profileFieldsCompleted / 4) * 100);

  const budgetMix = useMemo(() => {
    const kgMultiplier = household === "1-2" ? 1 : household === "3-4" ? 1.5 : 2.2;
    const veggies = Math.round((weeklyBudget * 0.45) / 40);
    const grains = Math.round((weeklyBudget * 0.35) / 55);
    const extras = Math.max(1, Math.round(kgMultiplier * 2));
    return { veggies, grains, extras };
  }, [household, weeklyBudget]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-tr from-lime-100 via-yellow-50 to-white p-6">
        <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
          <div className="h-44 rounded-3xl bg-green-200/70" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="h-28 rounded-2xl bg-white" />
            <div className="h-28 rounded-2xl bg-white" />
            <div className="h-28 rounded-2xl bg-white" />
          </div>
          <div className="h-72 rounded-3xl bg-white" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-tr from-lime-100 via-yellow-50 to-white py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Hero Welcome Banner */}
        <Motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-green-900 via-green-800 to-lime-700 text-white p-6 sm:p-9 shadow-2xl"
        >
          <Motion.div
            aria-hidden="true"
            animate={{ y: [0, -12, 0], x: [0, 8, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-12 -right-12 w-52 h-52 rounded-full bg-yellow-400/15 blur-2xl"
          />
          <Motion.div
            aria-hidden="true"
            animate={{ y: [0, 12, 0], x: [0, -8, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -bottom-16 -left-12 w-56 h-56 rounded-full bg-lime-300/15 blur-2xl"
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4 sm:gap-5">
              <Motion.div
                whileHover={{ scale: 1.05, rotate: 3 }}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-yellow-400 to-lime-400 text-green-950 font-extrabold text-2xl sm:text-3xl flex items-center justify-center shadow-lg shrink-0"
              >
                {getInitials(user.name)}
              </Motion.div>

              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/15 border border-white/20 text-yellow-300 text-xs font-bold">
                  <FaCheckCircle /> Verified Buyer Account
                </span>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                  Welcome back, <span className="text-yellow-300">{user.name}</span>
                </h1>
                <p className="text-green-100 text-xs sm:text-sm">
                  {user.address
                    ? `Delivering to: ${user.address}`
                    : "Add your delivery address so local farmers know where to reach you."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/store"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-green-950 font-extrabold text-sm shadow-lg transition"
                >
                  <FaStore /> Browse AgriStore
                </Link>
              </Motion.div>

              <Motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleLogout}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-red-500/85 border border-white/20 text-white font-semibold text-sm transition cursor-pointer"
              >
                <FaSignOutAlt /> Logout
              </Motion.button>
            </div>
          </div>

          {/* Delivery Readiness Progress Strip */}
          <div className="relative z-10 mt-6 pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-xs sm:text-sm">
              <span className="font-bold text-yellow-300">
                Delivery Profile Readiness: {readinessPct}%
              </span>
              {readinessPct < 100 && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("profile");
                    setEditMode(true);
                  }}
                  className="underline text-lime-200 hover:text-white cursor-pointer font-medium"
                >
                  Complete details
                </button>
              )}
            </div>
            <div className="w-full sm:w-64 h-2.5 rounded-full bg-white/15 overflow-hidden">
              <Motion.div
                initial={{ width: 0 }}
                animate={{ width: `${readinessPct}%` }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-lime-400"
              />
            </div>
          </div>
        </Motion.section>

        {/* Customer Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[
            {
              label: "Fresh Crops Available",
              value: inStockCrops.length,
              sub: "Ready for farm-direct pickup/delivery",
              icon: "🥬",
              action: () => setActiveTab("picks"),
            },
            {
              label: "Saved Favorites",
              value: savedCrops.length,
              sub: "Crops bookmarked in your wishlist",
              icon: "💚",
              action: () => setActiveTab("saved"),
            },
            {
              label: "Delivery Readiness",
              value: `${readinessPct}%`,
              sub: user.contact ? `Contact: ${user.contact}` : "Add phone & address",
              icon: "📦",
              action: () => setActiveTab("profile"),
            },
          ].map((stat, idx) => (
            <Motion.button
              key={stat.label}
              type="button"
              onClick={stat.action}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              transition={{ delay: idx * 0.06, duration: 0.35 }}
              className="text-left bg-white/95 rounded-2xl p-5 shadow-md hover:shadow-xl border border-green-100 hover:border-yellow-400 transition flex items-center gap-4 cursor-pointer"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-lime-100 to-yellow-100 border border-green-200 flex items-center justify-center text-2xl shrink-0">
                {stat.icon}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {stat.label}
                </div>
                <div className="text-2xl font-extrabold text-green-900">{stat.value}</div>
                <div className="text-xs text-green-700 truncate">{stat.sub}</div>
              </div>
            </Motion.button>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex flex-wrap bg-white/90 p-1.5 rounded-2xl border border-green-200 shadow-sm gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition cursor-pointer ${active ? "text-green-900" : "text-green-900 hover:bg-lime-100/70"
                    }`}
                >
                  {active && (
                    <Motion.span
                      layoutId="customer-tab-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-green-700 to-green-600 shadow -z-10"
                    />
                  )}
                  <Icon className={active ? "text-yellow-300" : "text-green-600"} />
                  <span>
                    {tab.label}
                    {tab.key === "saved" && savedCrops.length > 0
                      ? ` (${savedCrops.length})`
                      : ""}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Views */}
        <AnimatePresence mode="wait">
          {activeTab === "picks" && (
            <Motion.section
              key="picks"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left 8 cols: Fresh Picks from AgriStore */}
              <div className="lg:col-span-8 bg-white/95 rounded-3xl p-6 shadow-xl border border-green-100 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-green-900">
                      🌱 Fresh Harvest Picks
                    </h2>
                    <p className="text-xs text-gray-500">
                      Bookmark crops with ♥ to keep your weekly shopping list handy.
                    </p>
                  </div>
                  <Link
                    to="/store"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-green-700 hover:text-yellow-600 transition"
                  >
                    Full Store <FaArrowRight className="text-xs" />
                  </Link>
                </div>

                {inStockCrops.length === 0 ? (
                  <div className="text-center py-12 text-gray-500 space-y-2">
                    <div className="text-4xl">🌾</div>
                    <p className="text-sm">No in-stock crops listed yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {inStockCrops.slice(0, 6).map((crop) => {
                      const isSaved = favorites.includes(crop._id);
                      return (
                        <Motion.div
                          key={crop._id}
                          whileHover={{ y: -3 }}
                          className="rounded-2xl border border-green-100 hover:border-yellow-400 bg-lime-50/40 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                        >
                          <div className="relative h-36 bg-lime-100">
                            {crop.cropImage ? (
                              <img
                                src={getImageUrl(crop.cropImage)}
                                alt={crop.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-4xl">
                                🌾
                              </div>
                            )}

                            <Motion.button
                              type="button"
                              whileTap={{ scale: 0.8 }}
                              onClick={() => toggleFavorite(crop._id)}
                              aria-label={isSaved ? "Remove from favorites" : "Save crop"}
                              className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-white/95 shadow flex items-center justify-center text-red-500 cursor-pointer"
                            >
                              {isSaved ? <FaHeart /> : <FaRegHeart className="text-gray-500" />}
                            </Motion.button>

                            <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-lg bg-green-950/80 text-yellow-300 text-xs font-extrabold">
                              ₹{crop.price}/kg
                            </span>
                          </div>

                          <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <h3 className="font-bold text-green-900 truncate">
                                  {crop.name}
                                </h3>
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-green-100 text-green-800 font-semibold shrink-0">
                                  {crop.quantity} kg
                                </span>
                              </div>
                              {crop.farmer?.name && (
                                <p className="text-xs text-gray-500 mt-1 truncate">
                                  👨‍🌾 {crop.farmer.name}
                                  {crop.farmer.farmerDetails?.location
                                    ? ` • ${crop.farmer.farmerDetails.location}`
                                    : ""}
                                </p>
                              )}
                            </div>

                            <Link
                              to="/store"
                              className="inline-flex items-center gap-1 text-xs font-bold text-green-700 hover:text-yellow-600 pt-1"
                            >
                              Order in AgriStore <FaArrowRight className="text-[10px]" />
                            </Link>
                          </div>
                        </Motion.div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right 4 cols: Customer Weekly Basket Budget Planner */}
              <div className="lg:col-span-4 bg-gradient-to-br from-green-900 via-green-800 to-lime-700 text-white rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-6 relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-yellow-400/15 blur-xl pointer-events-none" />

                <div className="relative z-10 space-y-4">
                  <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-bold text-yellow-300">
                    <FaWallet /> Weekly Basket Planner
                  </span>
                  <h3 className="text-xl font-extrabold leading-snug">
                    Plan Your Fresh Weekly Produce
                  </h3>

                  <div>
                    <label className="block text-xs text-green-200 mb-1.5 font-medium">
                      Household Size
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {["1-2", "3-4", "5+"].map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setHousehold(size)}
                          className={`py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${household === size
                            ? "bg-yellow-400 text-green-950 border-yellow-400"
                            : "bg-white/10 text-white border-white/20 hover:bg-white/15"
                            }`}
                        >
                          {size} People
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-green-200 font-medium">Weekly Budget</span>
                      <span className="font-extrabold text-yellow-300 text-sm">
                        ₹{weeklyBudget.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="500"
                      max="5000"
                      step="100"
                      value={weeklyBudget}
                      onChange={(e) => setWeeklyBudget(Number(e.target.value))}
                      className="w-full accent-yellow-400 cursor-pointer"
                    />
                  </div>

                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/15 space-y-2 text-xs">
                    <div className="font-bold text-yellow-300 uppercase tracking-wider">
                      Suggested Weekly Mix
                    </div>
                    <div className="flex justify-between">
                      <span className="text-green-100">🥦 Fresh Vegetables</span>
                      <span className="font-bold">~{budgetMix.veggies} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-green-100">🌾 Grains &amp; Pulses</span>
                      <span className="font-bold">~{budgetMix.grains} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-green-100">🍉 Seasonal Fruits</span>
                      <span className="font-bold">~{budgetMix.extras} kg</span>
                    </div>
                  </div>
                </div>

                <Link
                  to="/store"
                  className="relative z-10 w-full py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-green-950 font-extrabold text-sm text-center shadow-lg transition inline-flex items-center justify-center gap-2"
                >
                  <FaShoppingBasket /> Shop This Mix
                </Link>
              </div>
            </Motion.section>
          )}

          {activeTab === "saved" && (
            <Motion.section
              key="saved"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="bg-white/95 rounded-3xl p-6 sm:p-8 shadow-xl border border-green-100 space-y-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-extrabold text-green-900">
                    💚 Saved Crops Wishlist
                  </h2>
                  <p className="text-sm text-gray-600">
                    Quick access to the farm-fresh items you’ve bookmarked.
                  </p>
                </div>
                {savedCrops.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFavorites([])}
                    className="px-3.5 py-1.5 rounded-xl border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50 transition cursor-pointer"
                  >
                    Clear Wishlist
                  </button>
                )}
              </div>

              {savedCrops.length === 0 ? (
                <div className="text-center py-14 space-y-3">
                  <div className="text-5xl">🧺</div>
                  <h3 className="text-lg font-bold text-green-900">No Saved Crops Yet</h3>
                  <p className="text-sm text-gray-500 max-w-md mx-auto">
                    Tap the heart icon on any item in Fresh Picks to save your favorite harvests here.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("picks")}
                    className="px-5 py-2.5 rounded-xl bg-green-700 text-white text-sm font-bold hover:bg-green-800 transition cursor-pointer"
                  >
                    Explore Fresh Picks
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {savedCrops.map((crop) => (
                    <div
                      key={crop._id}
                      className="rounded-2xl border border-green-100 bg-lime-50/40 p-4 flex flex-col justify-between space-y-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-extrabold text-green-900">{crop.name}</h3>
                          <span className="text-xs font-bold text-yellow-700">
                            ₹{crop.price}/kg • {crop.quantity} kg left
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(crop._id)}
                          aria-label={`Remove ${crop.name}`}
                          className="text-red-500 hover:scale-110 transition cursor-pointer"
                        >
                          <FaHeart />
                        </button>
                      </div>
                      <p className="text-xs text-gray-600 line-clamp-2">
                        {crop.description || "Fresh seasonal farm produce."}
                      </p>
                      <Link
                        to="/store"
                        className="w-full py-2 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold text-center transition"
                      >
                        View in AgriStore
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </Motion.section>
          )}

          {activeTab === "profile" && (
            <Motion.section
              key="profile"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="bg-white/95 rounded-3xl p-6 sm:p-8 shadow-xl border border-green-100 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-green-900">
                    Delivery &amp; Profile Settings
                  </h2>
                  <p className="text-sm text-gray-600">
                    Keep your contact number and delivery address accurate for smooth local deliveries.
                  </p>
                </div>

                {!editMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditMode(true);
                      setFeedback({ type: "", text: "" });
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white font-bold text-sm shadow cursor-pointer self-start"
                  >
                    <FaEdit /> Edit Profile
                  </button>
                )}
              </div>

              {feedback.text && (
                <div
                  className={`rounded-xl border px-4 py-3 text-sm ${feedback.type === "success"
                    ? "border-green-200 bg-green-50 text-green-700"
                    : "border-red-200 bg-red-50 text-red-700"
                    }`}
                >
                  {feedback.text}
                </div>
              )}

              {editMode ? (
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-green-900 mb-1">
                        Full Name
                      </label>
                      <div className="relative">
                        <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-600 text-sm" />
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          className="w-full pl-10 pr-4 py-2.5 border border-green-200 bg-lime-50/60 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-green-900 mb-1">
                        Email Address
                      </label>
                      <div className="relative">
                        <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-600 text-sm" />
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="w-full pl-10 pr-4 py-2.5 border border-green-200 bg-lime-50/60 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-green-900 mb-1">
                      Contact Number
                    </label>
                    <div className="relative">
                      <FaPhoneAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-600 text-sm" />
                      <input
                        type="text"
                        name="contact"
                        value={formData.contact}
                        onChange={handleChange}
                        placeholder="+91 98765 43210"
                        className="w-full pl-10 pr-4 py-2.5 border border-green-200 bg-lime-50/60 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-green-900 mb-1">
                      Delivery Address
                    </label>
                    <div className="relative">
                      <FaMapMarkerAlt className="absolute left-3.5 top-3.5 text-green-600 text-sm" />
                      <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        rows="3"
                        placeholder="House/Flat, Street, City, Pincode"
                        className="w-full pl-10 pr-4 py-2.5 border border-green-200 bg-lime-50/60 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white font-bold text-sm shadow cursor-pointer disabled:opacity-60"
                    >
                      <FaSave /> {saving ? "Saving..." : "Save Changes"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditMode(false);
                        setFormData({
                          name: user.name || "",
                          email: user.email || "",
                          contact: user.contact || "",
                          address: user.address || "",
                        });
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold text-sm cursor-pointer"
                    >
                      <FaTimes /> Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: "Full Name", value: user.name, icon: FaUser },
                    { label: "Email Address", value: user.email, icon: FaEnvelope },
                    { label: "Contact Number", value: user.contact, icon: FaPhoneAlt },
                    { label: "Delivery Address", value: user.address, icon: FaMapMarkerAlt },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className="p-4 rounded-2xl bg-lime-50/60 border border-green-100 flex items-start gap-3"
                      >
                        <span className="p-2.5 rounded-xl bg-green-100 text-green-700 text-sm shrink-0">
                          <Icon />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                            {item.label}
                          </div>
                          <div className="text-sm sm:text-base font-bold text-green-900 break-words mt-0.5">
                            {item.value || "Not provided"}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
