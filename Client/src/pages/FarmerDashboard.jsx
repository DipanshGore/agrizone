import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import {
  FaBalanceScale,
  FaCalculator,
  FaCamera,
  FaChartBar,
  FaCheckCircle,
  FaEdit,
  FaEnvelope,
  FaExclamationTriangle,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaPlus,
  FaPlusCircle,
  FaRupeeSign,
  FaSave,
  FaSearch,
  FaSeedling,
  FaSignOutAlt,
  FaSortAmountDown,
  FaStore,
  FaTimes,
  FaTractor,
  FaTrash,
  FaUser,
} from "react-icons/fa";
import api, { BASE_URL, getErrorMessage } from "../utils/api";
import { clearAuth } from "../utils/auth";

const buildCropFormData = (crop, imageFile) => {
  const formData = new FormData();
  formData.append("name", crop.name ?? "");
  formData.append("category", crop.category ?? "");
  formData.append("quantity", crop.quantity ?? "");
  formData.append("price", crop.price ?? "");
  formData.append("description", crop.description ?? "");
  if (imageFile) {
    formData.append("cropImage", imageFile);
  }
  return formData;
};

const tabs = [
  { key: "crops", label: "My Harvests", icon: FaSeedling },
  { key: "add", label: "Add Harvest", icon: FaPlusCircle },
  { key: "analytics", label: "Farm Analytics", icon: FaChartBar },
  { key: "profile", label: "Farm Profile", icon: FaUser },
];

const emptyNewCrop = {
  name: "",
  category: "",
  quantity: "",
  price: "",
  description: "",
  cropImage: null,
};

export default function FarmerDashboard() {
  const [user, setUser] = useState(null);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("crops");

  const [editMode, setEditMode] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [newCrop, setNewCrop] = useState(emptyNewCrop);
  const [newCropPreviewUrl, setNewCropPreviewUrl] = useState("");
  const [addingCrop, setAddingCrop] = useState(false);

  const [editingCrop, setEditingCrop] = useState(null);
  const [savingCrop, setSavingCrop] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [commissionPct, setCommissionPct] = useState(18);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      api.get("/farmer/me"),
      api.get("/crops/my").catch(() => ({ data: [] })),
    ])
      .then(([profileRes, cropsRes]) => {
        if (cancelled) return;
        setUser(profileRes.data);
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
    if (!newCrop.cropImage) {
      setNewCropPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(newCrop.cropImage);
    setNewCropPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [newCrop.cropImage]);

  const showMessage = (type, text) => {
    setFeedback({ type, text });
  };

  const handleLogout = () => {
    clearAuth();
    navigate("/login");
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await api.put("/farmer/me", user);
      setUser(res.data);
      setEditMode(false);
      showMessage("success", "Farm profile updated!");
    } catch (err) {
      showMessage("error", getErrorMessage(err, "Error updating profile"));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("profileImage", file);

    try {
      const res = await api.put("/farmer/me/profile-picture", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setUser(res.data);
      showMessage("success", "Farm profile picture updated!");
    } catch (err) {
      showMessage("error", getErrorMessage(err, "Error uploading profile picture"));
    }
  };

  const handleRemoveImage = async () => {
    try {
      const res = await api.delete("/farmer/me/profile-picture");
      setUser(res.data);
      showMessage("success", "Profile picture removed.");
    } catch (err) {
      showMessage("error", getErrorMessage(err, "Error removing profile picture"));
    }
  };

  const handleAddCrop = async (e) => {
    e.preventDefault();
    setAddingCrop(true);
    setFeedback({ type: "", text: "" });
    try {
      const formData = buildCropFormData(newCrop, newCrop.cropImage);
      const res = await api.post("/crops", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setCrops((prev) => [res.data, ...prev]);
      setNewCrop(emptyNewCrop);
      setActiveTab("crops");
      showMessage("success", `Harvest "${res.data.name}" published!`);
    } catch (err) {
      showMessage("error", getErrorMessage(err, "Error adding crop"));
    } finally {
      setAddingCrop(false);
    }
  };

  const handleEditCrop = async (e) => {
    e.preventDefault();
    setSavingCrop(true);
    setFeedback({ type: "", text: "" });
    try {
      const formData = buildCropFormData(editingCrop, editingCrop.newCropImage);
      const res = await api.put(`/crops/${editingCrop._id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setCrops((prev) => prev.map((c) => (c._id === editingCrop._id ? res.data : c)));
      setEditingCrop(null);
      showMessage("success", "Crop listing updated!");
    } catch (err) {
      showMessage("error", getErrorMessage(err, "Error updating crop"));
    } finally {
      setSavingCrop(false);
    }
  };

  const handleQuickAdjust = async (crop, { deltaKg = 0, deltaPrice = 0 }) => {
    const nextQty = Math.max(0, (Number(crop.quantity) || 0) + deltaKg);
    const nextPrice = Math.max(1, (Number(crop.price) || 0) + deltaPrice);
    try {
      const formData = buildCropFormData(
        { ...crop, quantity: nextQty, price: nextPrice },
        null
      );
      const res = await api.put(`/crops/${crop._id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setCrops((prev) => prev.map((c) => (c._id === crop._id ? res.data : c)));
    } catch (err) {
      showMessage("error", getErrorMessage(err, "Failed to update crop"));
    }
  };

  const handleDeleteCrop = async (id) => {
    try {
      await api.delete(`/crops/${id}`);
      setCrops((prev) => prev.filter((c) => c._id !== id));
      setConfirmDeleteId(null);
      showMessage("success", "Crop listing removed.");
    } catch (err) {
      showMessage("error", getErrorMessage(err, "Error deleting crop"));
    }
  };

  const categories = useMemo(() => {
    const unique = new Set(crops.map((c) => c.category?.trim()).filter(Boolean));
    return ["All", ...Array.from(unique)];
  }, [crops]);

  const stats = useMemo(() => {
    const totalKg = crops.reduce((sum, c) => sum + (Number(c.quantity) || 0), 0);
    const totalValue = crops.reduce(
      (sum, c) => sum + (Number(c.quantity) || 0) * (Number(c.price) || 0),
      0
    );
    const lowStockItems = crops.filter((c) => (Number(c.quantity) || 0) <= 10);
    const inStockCount = crops.filter((c) => (Number(c.quantity) || 0) > 0).length;
    const avgPricePerKg =
      crops.length > 0
        ? Math.round(crops.reduce((sum, c) => sum + (Number(c.price) || 0), 0) / crops.length)
        : 0;

    return { totalKg, totalValue, lowStockItems, inStockCount, avgPricePerKg };
  }, [crops]);

  const categoryBreakdown = useMemo(() => {
    const grouped = {};
    crops.forEach((crop) => {
      const cat = crop.category?.trim() || "Uncategorized";
      const kg = Number(crop.quantity) || 0;
      const val = kg * (Number(crop.price) || 0);
      if (!grouped[cat]) grouped[cat] = { category: cat, kg: 0, value: 0, count: 0 };
      grouped[cat].kg += kg;
      grouped[cat].value += val;
      grouped[cat].count += 1;
    });
    return Object.values(grouped).sort((a, b) => b.value - a.value);
  }, [crops]);

  const profileCompleteness = useMemo(() => {
    if (!user) return 0;
    const checks = [
      Boolean(user.name?.trim()),
      Boolean(user.email?.trim()),
      Boolean(user.farmerDetails?.contact?.trim()),
      Boolean(user.farmerDetails?.location?.trim()),
      Boolean(user.profileImage),
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [user]);

  const filteredCrops = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = crops.filter((crop) => {
      if (lowStockOnly && (Number(crop.quantity) || 0) > 10) return false;
      if (
        selectedCategory !== "All" &&
        crop.category?.trim().toLowerCase() !== selectedCategory.toLowerCase()
      ) {
        return false;
      }
      if (!query) return true;
      return [crop.name, crop.category, crop.description]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(query));
    });

    if (sortBy === "low-stock") {
      return [...list].sort((a, b) => Number(a.quantity) - Number(b.quantity));
    }
    if (sortBy === "high-value") {
      return [...list].sort(
        (a, b) =>
          Number(b.quantity) * Number(b.price) - Number(a.quantity) * Number(a.price)
      );
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return list;
  }, [crops, search, selectedCategory, sortBy, lowStockOnly]);

  const newCropBatchValue =
    (Number(newCrop.quantity) || 0) * (Number(newCrop.price) || 0);
  const directSavings = Math.round((stats.totalValue * commissionPct) / 100);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-tr from-lime-100 via-yellow-50 to-white p-6">
        <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
          <div className="h-44 rounded-3xl bg-green-200/70" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 rounded-2xl bg-white" />
            ))}
          </div>
          <div className="h-80 rounded-3xl bg-white" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-tr from-lime-100 via-yellow-50 to-white py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Animated Farm Command Banner */}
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
              <div className="shrink-0">
                {user.profileImage ? (
                  <img
                    src={`${BASE_URL}${user.profileImage}`}
                    alt={user.name}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-yellow-400 shadow-lg"
                  />
                ) : (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-yellow-400 to-lime-400 text-green-950 text-3xl flex items-center justify-center shadow-lg">
                    🧑‍🌾
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/15 border border-white/20 text-yellow-300 text-xs font-bold">
                  <FaTractor /> Farmer Command Center
                </span>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                  Welcome, <span className="text-yellow-300">{user.name}</span>
                </h1>
                <p className="text-green-100 text-xs sm:text-sm flex flex-wrap gap-x-4 gap-y-1">
                  <span>📍 {user.farmerDetails?.location || "Farm location not set"}</span>
                  <span>📞 {user.farmerDetails?.contact || "Contact not set"}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveTab("add")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-green-950 font-extrabold text-sm shadow-lg transition cursor-pointer"
              >
                <FaPlus /> Add Harvest
              </Motion.button>

              <Motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/store"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-semibold text-sm transition"
                >
                  <FaStore /> AgriStore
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

          {/* Farm Profile Completeness Strip */}
          <div className="relative z-10 mt-6 pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
              <span className="font-bold text-yellow-300">
                Farm Profile Completeness: {profileCompleteness}%
              </span>
              {profileCompleteness < 100 && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("profile");
                    setEditMode(true);
                  }}
                  className="underline text-lime-200 hover:text-white cursor-pointer font-medium"
                >
                  Complete farm details
                </button>
              )}
            </div>
            <div className="w-full sm:w-64 h-2.5 rounded-full bg-white/15 overflow-hidden">
              <Motion.div
                initial={{ width: 0 }}
                animate={{ width: `${profileCompleteness}%` }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-lime-400"
              />
            </div>
          </div>
        </Motion.section>

        {/* Feedback Alert */}
        <AnimatePresence>
          {feedback.text && (
            <Motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className={`rounded-2xl border px-4 py-3 text-sm flex items-center justify-between gap-3 ${feedback.type === "success"
                ? "border-green-200 bg-green-50 text-green-800"
                : "border-red-200 bg-red-50 text-red-700"
                }`}
            >
              <span>{feedback.text}</span>
              <button
                type="button"
                onClick={() => setFeedback({ type: "", text: "" })}
                className="opacity-70 hover:opacity-100 cursor-pointer"
              >
                <FaTimes />
              </button>
            </Motion.div>
          )}
        </AnimatePresence>

        {/* Farmer Business KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Total Harvest Stock",
              value: `${stats.totalKg.toLocaleString("en-IN")} kg`,
              sub: `${stats.inStockCount} of ${crops.length} crops active`,
              icon: FaBalanceScale,
              action: () => setActiveTab("crops"),
            },
            {
              label: "Inventory Valuation",
              value: `₹${stats.totalValue.toLocaleString("en-IN")}`,
              sub: `Avg ₹${stats.avgPricePerKg}/kg across crops`,
              icon: FaRupeeSign,
              action: () => setActiveTab("analytics"),
            },
            {
              label: "Commission Saved",
              value: `₹${directSavings.toLocaleString("en-IN")}`,
              sub: `Est. ${commissionPct}% vs mandi fees`,
              icon: FaCheckCircle,
              action: () => setActiveTab("analytics"),
            },
            {
              label: "Restock Alerts",
              value: stats.lowStockItems.length,
              sub:
                stats.lowStockItems.length > 0
                  ? "Crops at ≤ 10 kg stock"
                  : "All harvests well stocked",
              icon: FaExclamationTriangle,
              action: () => {
                setLowStockOnly(true);
                setActiveTab("crops");
              },
            },
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <Motion.button
                key={card.label}
                type="button"
                onClick={card.action}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                transition={{ delay: idx * 0.05, duration: 0.35 }}
                className="text-left bg-white/95 rounded-2xl p-5 shadow-md hover:shadow-xl border border-green-100 hover:border-yellow-400 transition flex items-center gap-4 cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-lime-100 to-yellow-100 border border-green-200 flex items-center justify-center text-green-800 text-lg shrink-0">
                  <Icon />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    {card.label}
                  </div>
                  <div className="text-2xl font-extrabold text-green-900 truncate">
                    {card.value}
                  </div>
                  <div className="text-xs text-green-700 truncate">{card.sub}</div>
                </div>
              </Motion.button>
            );
          })}
        </div>

        {/* Sliding Tab Switcher */}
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
                    layoutId="farmer-tab-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-green-700 to-green-600 shadow -z-10"
                  />
                )}
                <Icon className={active ? "text-yellow-300" : "text-green-600"} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tab Workspace */}
        <AnimatePresence mode="wait">
          {activeTab === "crops" && (
            <Motion.section
              key="crops"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-5"
            >
              {/* Search, Category Filter & Sort Toolbar */}
              <div className="bg-white/95 rounded-2xl p-4 shadow-md border border-green-100 space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                  <div className="relative flex-1 max-w-sm">
                    <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-600 text-sm" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search your harvests..."
                      className="w-full pl-10 pr-4 py-2 rounded-xl border border-green-200 bg-lime-50/60 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setLowStockOnly((prev) => !prev)}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer inline-flex items-center gap-1.5 ${lowStockOnly
                        ? "bg-amber-100 border-amber-400 text-amber-900"
                        : "bg-lime-50/60 border-green-200 text-gray-700 hover:border-yellow-400"
                        }`}
                    >
                      <FaExclamationTriangle className="text-amber-500" />
                      Low Stock (≤ 10 kg)
                    </button>

                    <div className="inline-flex items-center gap-2 bg-lime-50/60 border border-green-200 rounded-xl px-3 py-1.5 text-xs sm:text-sm">
                      <FaSortAmountDown className="text-green-700" />
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        aria-label="Sort crops"
                        className="bg-transparent font-semibold text-green-900 focus:outline-none cursor-pointer"
                      >
                        <option value="default">Sort: Latest</option>
                        <option value="low-stock">Low Stock First</option>
                        <option value="high-value">Highest Batch Value</option>
                        <option value="price-desc">Highest Rate (₹/kg)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {categories.length > 1 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${selectedCategory === cat
                          ? "bg-green-700 text-white border-green-700"
                          : "bg-lime-50/70 text-green-900 border-green-200 hover:border-yellow-400"
                          }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {filteredCrops.length === 0 ? (
                <div className="bg-white/95 rounded-3xl p-12 text-center shadow-lg border border-green-100 space-y-3">
                  <div className="text-5xl">🌱</div>
                  <h3 className="text-xl font-bold text-green-900">No Harvests Found</h3>
                  <p className="text-sm text-gray-600 max-w-md mx-auto">
                    {crops.length === 0
                      ? "Add your first harvest batch to start tracking stock, valuation, and AgriStore availability."
                      : "No crops match your current search or filter."}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (crops.length === 0) {
                        setActiveTab("add");
                      } else {
                        setSearch("");
                        setSelectedCategory("All");
                        setLowStockOnly(false);
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl bg-green-700 text-white text-sm font-bold hover:bg-green-800 transition cursor-pointer"
                  >
                    {crops.length === 0 ? "Add First Harvest" : "Reset Filters"}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCrops.map((crop) => {
                    const qty = Number(crop.quantity) || 0;
                    const price = Number(crop.price) || 0;
                    const batchValue = qty * price;
                    const statusBadge =
                      qty <= 0
                        ? { text: "Sold Out", cls: "bg-red-500 text-white" }
                        : qty <= 10
                          ? { text: `Restock Soon (${qty} kg)`, cls: "bg-amber-400 text-green-950" }
                          : { text: `${qty} kg Ready`, cls: "bg-lime-400 text-green-950" };

                    return (
                      <Motion.article
                        key={crop._id}
                        layout
                        whileHover={{ y: -4 }}
                        className="bg-white/95 rounded-3xl shadow-lg hover:shadow-xl transition border border-green-100 hover:border-yellow-400 overflow-hidden flex flex-col"
                      >
                        <div className="relative h-44 bg-lime-100">
                          {crop.cropImage ? (
                            <img
                              src={`${BASE_URL}${crop.cropImage}`}
                              alt={crop.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-6xl">
                              🌾
                            </div>
                          )}

                          <span
                            className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-extrabold shadow ${statusBadge.cls}`}
                          >
                            {statusBadge.text}
                          </span>

                          {crop.category && (
                            <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-white/90 text-green-900 text-xs font-bold shadow">
                              {crop.category}
                            </span>
                          )}

                          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                            <span className="px-3 py-1 rounded-xl bg-green-950/85 text-yellow-300 text-sm font-extrabold border border-white/15">
                              ₹{price}/kg
                            </span>
                            <span className="px-2.5 py-1 rounded-xl bg-black/60 text-white text-xs font-bold">
                              Batch: ₹{batchValue.toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>

                        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                          {editingCrop && editingCrop._id === crop._id ? (
                            <form onSubmit={handleEditCrop} className="space-y-3">
                              <input
                                type="text"
                                placeholder="Crop Name"
                                value={editingCrop.name}
                                onChange={(e) =>
                                  setEditingCrop({ ...editingCrop, name: e.target.value })
                                }
                                className="w-full border border-green-200 bg-lime-50/60 p-2 rounded-xl text-sm"
                                required
                              />
                              <input
                                type="text"
                                placeholder="Category"
                                value={editingCrop.category || ""}
                                onChange={(e) =>
                                  setEditingCrop({ ...editingCrop, category: e.target.value })
                                }
                                className="w-full border border-green-200 bg-lime-50/60 p-2 rounded-xl text-sm"
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <input
                                  type="number"
                                  min="0"
                                  placeholder="Qty (kg)"
                                  value={editingCrop.quantity}
                                  onChange={(e) =>
                                    setEditingCrop({
                                      ...editingCrop,
                                      quantity: e.target.value,
                                    })
                                  }
                                  className="w-full border border-green-200 bg-lime-50/60 p-2 rounded-xl text-sm"
                                  required
                                />
                                <input
                                  type="number"
                                  min="1"
                                  placeholder="Price (₹)"
                                  value={editingCrop.price}
                                  onChange={(e) =>
                                    setEditingCrop({ ...editingCrop, price: e.target.value })
                                  }
                                  className="w-full border border-green-200 bg-lime-50/60 p-2 rounded-xl text-sm"
                                  required
                                />
                              </div>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                  setEditingCrop({
                                    ...editingCrop,
                                    newCropImage: e.target.files[0] || null,
                                  })
                                }
                                className="w-full text-xs text-gray-600"
                              />
                              <textarea
                                placeholder="Description"
                                rows="2"
                                value={editingCrop.description || ""}
                                onChange={(e) =>
                                  setEditingCrop({
                                    ...editingCrop,
                                    description: e.target.value,
                                  })
                                }
                                className="w-full border border-green-200 bg-lime-50/60 p-2 rounded-xl text-sm resize-none"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="submit"
                                  disabled={savingCrop}
                                  className="flex-1 py-2 bg-green-700 hover:bg-green-800 text-white text-xs font-bold rounded-xl cursor-pointer disabled:opacity-60"
                                >
                                  {savingCrop ? "Saving..." : "Save"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingCrop(null)}
                                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-bold rounded-xl cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </form>
                          ) : (
                            <>
                              <div className="space-y-1.5">
                                <h3 className="text-xl font-extrabold text-green-900">
                                  {crop.name}
                                </h3>
                                <p className="text-sm text-gray-600 line-clamp-2">
                                  {crop.description || "No harvest notes added yet."}
                                </p>
                              </div>

                              {/* Farmer Quick Field Controls (Stock + Daily Rate) */}
                              <div className="space-y-2 pt-2 border-t border-green-100">
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                  <div className="flex items-center justify-between bg-lime-50/80 border border-green-100 rounded-xl px-2.5 py-1.5">
                                    <span className="font-bold text-green-900">Stock</span>
                                    <div className="flex gap-1">
                                      <button
                                        type="button"
                                        onClick={() => handleQuickAdjust(crop, { deltaKg: -5 })}
                                        className="px-1.5 py-0.5 rounded bg-white border border-green-200 hover:bg-red-50 font-bold cursor-pointer"
                                      >
                                        -5
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleQuickAdjust(crop, { deltaKg: 10 })}
                                        className="px-1.5 py-0.5 rounded bg-green-700 text-white hover:bg-green-800 font-bold cursor-pointer"
                                      >
                                        +10
                                      </button>
                                    </div>
                                  </div>

                                  <div className="flex items-center justify-between bg-yellow-50/80 border border-yellow-200 rounded-xl px-2.5 py-1.5">
                                    <span className="font-bold text-yellow-900">Rate</span>
                                    <div className="flex gap-1">
                                      <button
                                        type="button"
                                        onClick={() => handleQuickAdjust(crop, { deltaPrice: -5 })}
                                        className="px-1.5 py-0.5 rounded bg-white border border-yellow-300 hover:bg-red-50 font-bold cursor-pointer"
                                      >
                                        -₹5
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleQuickAdjust(crop, { deltaPrice: 5 })}
                                        className="px-1.5 py-0.5 rounded bg-yellow-400 text-green-950 hover:bg-yellow-300 font-bold cursor-pointer"
                                      >
                                        +₹5
                                      </button>
                                    </div>
                                  </div>
                                </div>

                                {confirmDeleteId === crop._id ? (
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteCrop(crop._id)}
                                      className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                                    >
                                      Confirm Delete
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="px-3 py-2 rounded-xl bg-gray-200 text-gray-800 text-xs font-bold cursor-pointer"
                                    >
                                      Keep
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setEditingCrop(crop)}
                                      className="flex-1 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-green-950 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                                    >
                                      <FaEdit /> Edit Details
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(crop._id)}
                                      className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                                    >
                                      <FaTrash />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </Motion.article>
                    );
                  })}
                </div>
              )}
            </Motion.section>
          )}

          {activeTab === "add" && (
            <Motion.section
              key="add"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* Add Harvest Form */}
              <div className="lg:col-span-7 bg-white/95 rounded-3xl p-6 sm:p-8 shadow-xl border border-green-100 space-y-5">
                <div>
                  <h2 className="text-2xl font-extrabold text-green-900">
                    Record New Harvest Batch
                  </h2>
                  <p className="text-sm text-gray-600">
                    Enter your harvest yield, set your direct farm rate, and publish it to AgriStore.
                  </p>
                </div>

                <form onSubmit={handleAddCrop} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-green-900 mb-1">
                        Crop Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., Sharbati Wheat"
                        value={newCrop.name}
                        onChange={(e) => setNewCrop({ ...newCrop, name: e.target.value })}
                        required
                        className="w-full border border-green-200 bg-lime-50/60 p-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-green-900 mb-1">
                        Category
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., Grains, Vegetables, Spices"
                        value={newCrop.category}
                        onChange={(e) => setNewCrop({ ...newCrop, category: e.target.value })}
                        className="w-full border border-green-200 bg-lime-50/60 p-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-green-900 mb-1">
                        Harvest Quantity (kg)
                      </label>
                      <input
                        type="number"
                        min="0"
                        placeholder="e.g., 250"
                        value={newCrop.quantity}
                        onChange={(e) => setNewCrop({ ...newCrop, quantity: e.target.value })}
                        required
                        className="w-full border border-green-200 bg-lime-50/60 p-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-green-900 mb-1">
                        Direct Farm Rate (₹/kg)
                      </label>
                      <input
                        type="number"
                        min="1"
                        placeholder="e.g., 42"
                        value={newCrop.price}
                        onChange={(e) => setNewCrop({ ...newCrop, price: e.target.value })}
                        required
                        className="w-full border border-green-200 bg-lime-50/60 p-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-green-900 mb-1">
                      Harvest Photo
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        setNewCrop({ ...newCrop, cropImage: e.target.files[0] || null })
                      }
                      className="w-full border border-dashed border-green-300 bg-lime-50/50 p-3 rounded-xl text-sm text-gray-700 cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-green-900 mb-1">
                      Quality &amp; Harvest Notes
                    </label>
                    <textarea
                      rows="3"
                      placeholder="Harvest week, organic fertilizer used, moisture/grade notes..."
                      value={newCrop.description}
                      onChange={(e) => setNewCrop({ ...newCrop, description: e.target.value })}
                      className="w-full border border-green-200 bg-lime-50/60 p-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={addingCrop}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white font-extrabold shadow-lg cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
                  >
                    <FaPlusCircle />
                    {addingCrop ? "Publishing Harvest..." : "Publish Harvest Listing"}
                  </button>
                </form>
              </div>

              {/* Farmer Batch Summary & Photo Preview */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-gradient-to-br from-green-900 via-green-800 to-lime-700 text-white rounded-3xl p-6 shadow-xl space-y-4">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-yellow-300 flex items-center gap-2">
                    <FaCalculator /> Instant Batch Valuation
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white/10 rounded-2xl p-3.5 border border-white/15">
                      <div className="text-[11px] uppercase text-green-200">Gross Value</div>
                      <div className="text-xl font-extrabold text-yellow-300">
                        ₹{newCropBatchValue.toLocaleString("en-IN")}
                      </div>
                    </div>
                    <div className="bg-white/10 rounded-2xl p-3.5 border border-white/15">
                      <div className="text-[11px] uppercase text-green-200">
                        Est. Fee Saved ({commissionPct}%)
                      </div>
                      <div className="text-xl font-extrabold text-lime-300">
                        ₹{Math.round((newCropBatchValue * commissionPct) / 100).toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-3xl shadow-xl border border-green-100 overflow-hidden">
                  <div className="relative h-48 bg-gradient-to-br from-lime-100 to-yellow-50">
                    {newCropPreviewUrl ? (
                      <img
                        src={newCropPreviewUrl}
                        alt="Harvest preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-green-700">
                        <span className="text-5xl">🌾</span>
                        <span className="text-xs mt-2 font-medium">
                          Uploaded harvest photo preview
                        </span>
                      </div>
                    )}
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-lime-400 text-green-950 text-xs font-extrabold">
                      {newCrop.quantity ? `${newCrop.quantity} kg Ready` : "0 kg"}
                    </span>
                    <span className="absolute bottom-3 left-3 px-3 py-1 rounded-xl bg-green-950/80 text-yellow-300 text-sm font-extrabold">
                      ₹{newCrop.price || "0"}/kg
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-extrabold text-green-900">
                      {newCrop.name || "Crop Title"}
                    </h3>
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                      {newCrop.description || "Harvest quality notes appear here."}
                    </p>
                  </div>
                </div>
              </div>
            </Motion.section>
          )}

          {activeTab === "analytics" && (
            <Motion.section
              key="analytics"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Category Breakdown */}
              <div className="lg:col-span-7 bg-white/95 rounded-3xl p-6 sm:p-8 shadow-xl border border-green-100 space-y-5">
                <div>
                  <h2 className="text-2xl font-extrabold text-green-900">
                    📊 Inventory &amp; Revenue by Category
                  </h2>
                  <p className="text-sm text-gray-600">
                    Live breakdown of your active harvest stock and expected market value.
                  </p>
                </div>

                {categoryBreakdown.length === 0 ? (
                  <p className="text-sm text-gray-500 py-8 text-center">
                    Add harvests to see category stock and valuation charts.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {categoryBreakdown.map((item) => {
                      const pct =
                        stats.totalValue > 0
                          ? Math.max(6, Math.round((item.value / stats.totalValue) * 100))
                          : 0;
                      return (
                        <div key={item.category} className="space-y-1.5">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-bold text-green-900">
                              {item.category}{" "}
                              <span className="text-xs font-normal text-gray-500">
                                ({item.count} {item.count === 1 ? "crop" : "crops"} • {item.kg} kg)
                              </span>
                            </span>
                            <span className="font-extrabold text-green-800">
                              ₹{item.value.toLocaleString("en-IN")}
                            </span>
                          </div>
                          <div className="w-full h-3 rounded-full bg-lime-100 overflow-hidden">
                            <Motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.6, ease: "easeOut" }}
                              className="h-full rounded-full bg-gradient-to-r from-green-700 via-lime-500 to-yellow-400"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Low-Stock Action Queue */}
                <div className="pt-4 border-t border-green-100 space-y-3">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-amber-700 flex items-center gap-2">
                    <FaExclamationTriangle /> Restock Action Queue (≤ 10 kg)
                  </h3>
                  {stats.lowStockItems.length === 0 ? (
                    <p className="text-xs text-green-700 font-medium">
                      ✅ Every listing currently has more than 10 kg in stock.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {stats.lowStockItems.map((item) => (
                        <div
                          key={item._id}
                          className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-amber-50/80 border border-amber-200"
                        >
                          <div>
                            <div className="font-bold text-sm text-green-900">{item.name}</div>
                            <div className="text-xs text-amber-800">
                              Only {item.quantity} kg remaining
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleQuickAdjust(item, { deltaKg: 25 })}
                            className="px-3.5 py-1.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold cursor-pointer"
                          >
                            +25 kg Restock
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Direct Farm Profit Advantage Calculator */}
              <div className="lg:col-span-5 bg-gradient-to-br from-green-900 via-green-800 to-lime-700 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-bold text-yellow-300">
                    <FaCalculator /> Direct-to-Market Advantage
                  </span>
                  <h3 className="text-2xl font-extrabold leading-snug">
                    Keep More of Every Harvest
                  </h3>
                  <p className="text-xs sm:text-sm text-green-100 leading-relaxed">
                    Estimate how much intermediary/mandi commission you save by selling your active inventory directly on AgriZONE.
                  </p>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-green-200">Typical Middleman Margin</span>
                      <span className="font-extrabold text-yellow-300 text-sm">
                        {commissionPct}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="30"
                      value={commissionPct}
                      onChange={(e) => setCommissionPct(Number(e.target.value))}
                      className="w-full accent-yellow-400 cursor-pointer"
                    />
                  </div>

                  <div className="bg-white/10 rounded-2xl p-4 border border-white/15 space-y-2.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-green-100">Direct Catalog Value</span>
                      <span className="font-bold">
                        ₹{stats.totalValue.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="flex justify-between text-red-200">
                      <span>If sold via {commissionPct}% commission</span>
                      <span>
                        ₹{(stats.totalValue - directSavings).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-white/15 flex justify-between text-base font-extrabold text-yellow-300">
                      <span>Extra Profit Retained</span>
                      <span>+₹{directSavings.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab("add")}
                  className="w-full py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-green-950 font-extrabold text-sm shadow-lg transition cursor-pointer"
                >
                  List Another Harvest
                </button>
              </div>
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
                    Farm Profile &amp; Contact Settings
                  </h2>
                  <p className="text-sm text-gray-600">
                    Manage your farm identity, location, and profile photo.
                  </p>
                </div>

                {!editMode && (
                  <button
                    type="button"
                    onClick={() => setEditMode(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white font-bold text-sm shadow cursor-pointer self-start"
                  >
                    <FaEdit /> Edit Farm Profile
                  </button>
                )}
              </div>

              <div className="flex flex-col md:flex-row items-start gap-8">
                <div className="flex flex-col items-center w-full md:w-56 shrink-0 space-y-3">
                  <div className="relative">
                    {user.profileImage ? (
                      <img
                        src={`${BASE_URL}${user.profileImage}`}
                        alt={user.name}
                        className="w-44 h-48 rounded-2xl object-cover shadow-lg border-4 border-green-200"
                      />
                    ) : (
                      <div className="w-44 h-48 rounded-2xl bg-lime-100 border-4 border-green-200 shadow-lg flex flex-col items-center justify-center text-green-700">
                        <span className="text-6xl">🧑‍🌾</span>
                        <span className="text-xs mt-2 font-semibold">No photo</span>
                      </div>
                    )}

                    {editMode && (
                      <label className="absolute bottom-2 right-2 bg-green-700 hover:bg-green-800 text-white px-3 py-1.5 text-xs font-bold rounded-xl cursor-pointer shadow inline-flex items-center gap-1.5">
                        <FaCamera /> Change
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  {editMode && user.profileImage && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="px-4 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-xs font-bold cursor-pointer"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>

                <div className="flex-1 w-full">
                  {editMode ? (
                    <form onSubmit={handleProfileUpdate} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-green-900 mb-1">
                            Farmer Name
                          </label>
                          <input
                            type="text"
                            value={user.name || ""}
                            onChange={(e) => setUser({ ...user, name: e.target.value })}
                            required
                            className="w-full border border-green-200 bg-lime-50/60 p-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-green-900 mb-1">
                            Email Address
                          </label>
                          <input
                            type="email"
                            value={user.email || ""}
                            onChange={(e) => setUser({ ...user, email: e.target.value })}
                            required
                            className="w-full border border-green-200 bg-lime-50/60 p-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-green-900 mb-1">
                            Contact Number
                          </label>
                          <input
                            type="text"
                            placeholder="Phone number"
                            value={user.farmerDetails?.contact || ""}
                            onChange={(e) =>
                              setUser({
                                ...user,
                                farmerDetails: {
                                  ...(user.farmerDetails || { location: "" }),
                                  contact: e.target.value,
                                },
                              })
                            }
                            className="w-full border border-green-200 bg-lime-50/60 p-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-green-900 mb-1">
                            Farm Location
                          </label>
                          <input
                            type="text"
                            placeholder="Village / City"
                            value={user.farmerDetails?.location || ""}
                            onChange={(e) =>
                              setUser({
                                ...user,
                                farmerDetails: {
                                  ...(user.farmerDetails || { contact: "" }),
                                  location: e.target.value,
                                },
                              })
                            }
                            className="w-full border border-green-200 bg-lime-50/60 p-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 pt-2">
                        <button
                          type="submit"
                          disabled={savingProfile}
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-green-700 to-green-600 text-white font-bold text-sm shadow cursor-pointer disabled:opacity-60"
                        >
                          <FaSave /> {savingProfile ? "Saving..." : "Save Changes"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditMode(false)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold text-sm cursor-pointer"
                        >
                          <FaTimes /> Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { label: "Farmer Name", value: user.name, icon: FaUser },
                        { label: "Email Address", value: user.email, icon: FaEnvelope },
                        {
                          label: "Contact Number",
                          value: user.farmerDetails?.contact,
                          icon: FaPhoneAlt,
                        },
                        {
                          label: "Farm Location",
                          value: user.farmerDetails?.location,
                          icon: FaMapMarkerAlt,
                        },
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
                </div>
              </div>
            </Motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
