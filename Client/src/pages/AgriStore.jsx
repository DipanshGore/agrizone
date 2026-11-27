import { useState, useEffect, useMemo } from "react";
import { Link, Navigate } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import {
  FaArrowRight,
  FaCheckCircle,
  FaCreditCard,
  FaLeaf,
  FaLock,
  FaMapMarkerAlt,
  FaMinus,
  FaMoneyBillWave,
  FaPlus,
  FaReceipt,
  FaSearch,
  FaShieldAlt,
  FaShoppingBasket,
  FaSortAmountDown,
  FaTimes,
  FaTrash,
  FaUserTie,
} from "react-icons/fa";
import api, { BASE_URL, getErrorMessage } from "../utils/api";
import { getRole, getToken, getUser, isApproved } from "../utils/auth";
import { loadRazorpayScript } from "../utils/razorpay";

export default function AgriStore() {
  const token = getToken();
  const role = getRole();
  const approved = isApproved();
  const user = getUser();

  const isAuthenticated = Boolean(token && role);
  const hasAccess = isAuthenticated && (role === "admin" || approved);

  const [redirectToLogin, setRedirectToLogin] = useState(false);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(hasAccess);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [cart, setCart] = useState({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quickViewCrop, setQuickViewCrop] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [shipping, setShipping] = useState({
    name: user?.name || "",
    contact: "",
    address: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [razorpayEnabled, setRazorpayEnabled] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      const timer = setTimeout(() => setRedirectToLogin(true), 3000);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!hasAccess) return;
    let cancelled = false;

    setLoading(true);
    api
      .get("/crops")
      .then((res) => {
        if (!cancelled) {
          setCrops(Array.isArray(res.data) ? res.data : []);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(getErrorMessage(err, "Failed to load crops"));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hasAccess]);

  useEffect(() => {
    if (!hasAccess || role !== "customer") return;
    let cancelled = false;

    Promise.all([
      api.get("/customer/me").catch(() => null),
      api.get("/orders/payment-config").catch(() => null),
    ]).then(([profileRes, configRes]) => {
      if (cancelled) return;
      if (profileRes?.data) {
        setShipping({
          name: profileRes.data.name || "",
          contact: profileRes.data.contact || "",
          address: profileRes.data.address || "",
        });
      }
      if (configRes?.data && typeof configRes.data.razorpayEnabled === "boolean") {
        setRazorpayEnabled(configRes.data.razorpayEnabled);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [hasAccess, role]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setQuickViewCrop(null);
        if (!placingOrder) setCheckoutOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [placingOrder]);

  const categories = useMemo(() => {
    const unique = new Set(crops.map((c) => c.category?.trim()).filter(Boolean));
    return ["All", ...Array.from(unique)];
  }, [crops]);

  const activeFarmerCount = useMemo(() => {
    const ids = new Set(crops.map((c) => c.farmer?._id || c.farmer?.name).filter(Boolean));
    return ids.size;
  }, [crops]);

  const filteredCrops = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = crops.filter((crop) => {
      if (inStockOnly && !(Number(crop.quantity) > 0)) return false;

      const matchesCategory =
        selectedCategory === "All" ||
        crop.category?.trim().toLowerCase() === selectedCategory.toLowerCase();
      if (!matchesCategory) return false;

      if (!query) return true;
      return [
        crop.name,
        crop.category,
        crop.description,
        crop.farmer?.name,
        crop.farmer?.farmerDetails?.location,
      ]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(query));
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    if (sortBy === "stock-desc") {
      return [...list].sort((a, b) => Number(b.quantity) - Number(a.quantity));
    }
    return list;
  }, [crops, search, selectedCategory, sortBy, inStockOnly]);

  const updateCartQty = (crop, delta) => {
    setCart((prev) => {
      const current = prev[crop._id]?.qty || 0;
      const nextQty = Math.max(0, Math.min(Number(crop.quantity) || 0, current + delta));
      if (nextQty === 0) {
        const rest = { ...prev };
        delete rest[crop._id];
        return rest;
      }
      return { ...prev, [crop._id]: { crop, qty: nextQty } };
    });
  };

  const removeFromCart = (cropId) => {
    setCart((prev) => {
      const rest = { ...prev };
      delete rest[cropId];
      return rest;
    });
  };

  const cartItems = Object.values(cart);
  const totalKg = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cartItems.reduce(
    (sum, item) => sum + Number(item.crop.price) * item.qty,
    0
  );
  const deliveryFee = cartTotal > 0 ? (cartTotal >= 500 ? 0 : 0) : 0;
  const grandTotal = cartTotal + deliveryFee;

  const openCheckout = () => {
    setCheckoutError("");
    setPlacedOrder(null);
    setDrawerOpen(false);
    setCheckoutOpen(true);
  };

  const finalizeOrderSuccess = (createdOrder, orderedEntries) => {
    const qtyMap = new Map(orderedEntries.map((item) => [item.cropId, item.quantityKg]));
    setCrops((prev) =>
      prev.map((c) =>
        qtyMap.has(c._id)
          ? { ...c, quantity: Math.max(0, Number(c.quantity) - qtyMap.get(c._id)) }
          : c
      )
    );
    setCart({});
    setPlacedOrder(createdOrder);
    setPlacingOrder(false);
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    const orderedEntries = cartItems.map(({ crop, qty }) => ({
      cropId: crop._id,
      quantityKg: qty,
    }));

    setCheckoutError("");
    setPlacingOrder(true);

    if (paymentMethod === "cod") {
      try {
        const res = await api.post("/orders", {
          items: orderedEntries,
          shippingAddress: shipping,
          paymentMethod: "cod",
        });
        finalizeOrderSuccess(res.data, orderedEntries);
      } catch (err) {
        setCheckoutError(getErrorMessage(err, "Unable to place COD order"));
        setPlacingOrder(false);
      }
      return;
    }

    // Real Razorpay Payment Gateway flow
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        setCheckoutError("Failed to load Razorpay Checkout SDK. Check your internet connection.");
        setPlacingOrder(false);
        return;
      }

      const orderRes = await api.post("/orders/razorpay/create-order", {
        items: orderedEntries,
        shippingAddress: shipping,
      });

      const { razorpayOrderId, amount, currency, keyId } = orderRes.data;

      const options = {
        key: keyId,
        amount,
        currency,
        name: "AgriZONE AgriStore",
        description: `Fresh Farm Harvest (${totalKg} kg)`,
        order_id: razorpayOrderId,
        prefill: {
          name: shipping.name,
          email: user?.email || "",
          contact: shipping.contact,
        },
        notes: {
          address: shipping.address,
        },
        theme: {
          color: "#15803d",
        },
        handler: async (response) => {
          try {
            const verifyRes = await api.post("/orders/razorpay/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              items: orderedEntries,
              shippingAddress: shipping,
            });
            finalizeOrderSuccess(verifyRes.data, orderedEntries);
          } catch (verifyErr) {
            setCheckoutError(
              getErrorMessage(
                verifyErr,
                "Payment received, but server verification failed. Please contact support."
              )
            );
            setPlacingOrder(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPlacingOrder(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => {
        setCheckoutError(resp?.error?.description || "Razorpay payment failed or was declined.");
        setPlacingOrder(false);
      });
      rzp.open();
    } catch (err) {
      setCheckoutError(getErrorMessage(err, "Unable to initialize Razorpay payment"));
      setPlacingOrder(false);
    }
  };

  if (!isAuthenticated) {
    if (redirectToLogin) {
      return <Navigate to="/login" replace />;
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-lime-100 via-yellow-50 to-white p-4">
        <Motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/95 shadow-2xl rounded-3xl p-8 max-w-md w-full text-center border border-green-100"
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-yellow-100 flex items-center justify-center text-3xl">
            ⚠️
          </div>
          <h1 className="text-2xl font-extrabold text-green-900 mb-2">
            Please Login First
          </h1>
          <p className="text-gray-600 mb-6 text-sm">
            You’ll need to sign in to explore AgriStore harvests. Redirecting you shortly...
          </p>
          <div className="w-full bg-green-100 rounded-full h-2 overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-green-600 via-lime-500 to-yellow-400 animate-progress" />
          </div>
          <p className="text-xs text-gray-400 mt-3">Taking you to login page ⏳</p>
        </Motion.div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-lime-100 via-yellow-50 to-white p-4">
        <div className="p-8 text-center bg-white rounded-3xl shadow-xl border border-green-100 max-w-md">
          <div className="text-4xl mb-3">🚫</div>
          <h1 className="text-2xl font-extrabold text-red-600">Access Denied</h1>
          <p className="mt-2 text-gray-600 text-sm">
            Your account is pending admin approval. Please wait until you are approved.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-tr from-lime-100 via-yellow-50 to-white py-8 sm:py-10 px-4 sm:px-6 lg:px-8 relative overflow-x-clip">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Animated Store Hero Header */}
        <Motion.section
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-green-900 via-green-800 to-lime-700 text-white p-6 sm:p-10 shadow-2xl"
        >
          <Motion.div
            aria-hidden="true"
            animate={{ y: [0, -14, 0], x: [0, 10, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-12 -right-12 w-52 h-52 rounded-full bg-yellow-400/15 blur-2xl"
          />
          <Motion.div
            aria-hidden="true"
            animate={{ y: [0, 12, 0], x: [0, -10, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -bottom-16 -left-12 w-56 h-56 rounded-full bg-lime-300/15 blur-2xl"
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/20 text-yellow-300 text-xs font-bold tracking-wide">
                <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse" />
                <FaLeaf /> Fresh Harvest Live
              </span>

              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Agri<span className="text-yellow-400">Store</span> Marketplace
              </h1>

              <p className="text-green-100 text-sm sm:text-base">
                Welcome{user?.name ? `, ${user.name}` : ""}! Discover farm-fresh crops listed directly by local growers.
              </p>

              {/* Live Marketplace Stats Pills */}
              <div className="flex flex-wrap gap-2.5 pt-1 text-xs font-semibold">
                <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15">
                  🌾 {crops.length} Crops Listed
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15">
                  👨‍🌾 {activeFarmerCount} Local Farmers
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15">
                  🏷️ {Math.max(0, categories.length - 1)} Categories
                </span>
              </div>
            </div>

            {/* Search + Basket Trigger */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1 sm:w-72">
                <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-700 text-sm" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search crop, farmer, city..."
                  className="w-full pl-10 pr-9 py-3 rounded-2xl bg-white/95 text-gray-800 placeholder:text-gray-400 border border-white/30 shadow-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 text-sm"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                  >
                    <FaTimes />
                  </button>
                )}
              </div>

              {role === "customer" && (
                <Motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setDrawerOpen(true)}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-yellow-400 to-lime-400 text-green-950 font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer shrink-0"
                >
                  <FaShoppingBasket />
                  <span>Basket ({totalKg} kg)</span>
                  {cartTotal > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-green-950 text-yellow-300 text-xs">
                      ₹{cartTotal}
                    </span>
                  )}
                </Motion.button>
              )}
            </div>
          </div>
        </Motion.section>

        {/* Controls Bar: Sliding Category Pills + Sort + Stock Toggle */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-md border border-green-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-4 py-1.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                    active ? "text-white" : "text-green-900 hover:bg-lime-100/70"
                  }`}
                >
                  {active && (
                    <Motion.span
                      layoutId="store-category-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-green-700 to-green-600 shadow -z-10"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setInStockOnly((prev) => !prev)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer inline-flex items-center gap-1.5 ${
                inStockOnly
                  ? "bg-green-100 border-green-400 text-green-900"
                  : "bg-lime-50/60 border-green-200 text-gray-700 hover:border-yellow-400"
              }`}
            >
              <FaCheckCircle className={inStockOnly ? "text-green-700" : "text-gray-400"} />
              In Stock Only
            </button>

            <div className="inline-flex items-center gap-2 bg-lime-50/60 border border-green-200 rounded-xl px-3 py-1.5 text-xs sm:text-sm">
              <FaSortAmountDown className="text-green-700" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort crops"
                className="bg-transparent font-semibold text-green-900 focus:outline-none cursor-pointer"
              >
                <option value="default">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="stock-desc">Highest Stock</option>
              </select>
            </div>
          </div>
        </div>

        {/* Crop Grid / Loading Skeletons / Empty State */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl border border-green-100 overflow-hidden shadow-md animate-pulse"
              >
                <div className="h-52 bg-lime-100" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-green-100 rounded w-2/3" />
                  <div className="h-4 bg-lime-100 rounded w-1/2" />
                  <div className="h-12 bg-gray-100 rounded" />
                  <div className="h-10 bg-green-100 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-6 text-center font-medium">
            {error}
          </div>
        ) : filteredCrops.length === 0 ? (
          <Motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/95 rounded-3xl p-12 text-center shadow-lg border border-green-100 space-y-3"
          >
            <div className="text-5xl">🌾</div>
            <h2 className="text-xl font-bold text-green-900">No Matching Crops Found</h2>
            <p className="text-sm text-gray-600 max-w-md mx-auto">
              Try clearing your search query or switching category filters to see more fresh harvests.
            </p>
            {(search || selectedCategory !== "All" || inStockOnly) && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("All");
                  setInStockOnly(false);
                }}
                className="mt-2 px-5 py-2 rounded-xl bg-green-700 text-white text-sm font-bold hover:bg-green-800 transition cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </Motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCrops.map((crop, idx) => {
              const inCartQty = cart[crop._id]?.qty || 0;
              const qty = Number(crop.quantity) || 0;
              const stockBadge =
                qty <= 0
                  ? { text: "Out of Stock", cls: "bg-red-500 text-white" }
                  : qty <= 10
                  ? { text: `Low Stock (${qty} kg)`, cls: "bg-amber-400 text-green-950" }
                  : { text: `${qty} kg Fresh`, cls: "bg-lime-400 text-green-950" };

              return (
                <Motion.article
                  key={crop._id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -6 }}
                  transition={{ delay: Math.min(idx * 0.04, 0.25), duration: 0.35 }}
                  className="bg-white/95 rounded-3xl shadow-lg hover:shadow-2xl transition-shadow border border-green-100 hover:border-yellow-400 overflow-hidden flex flex-col group"
                >
                  {/* Crop Image + Badges */}
                  <div
                    onClick={() => setQuickViewCrop(crop)}
                    className="relative h-52 overflow-hidden bg-gradient-to-br from-lime-100 to-yellow-50 cursor-pointer"
                  >
                    {crop.cropImage ? (
                      <img
                        src={`${BASE_URL}${crop.cropImage}`}
                        alt={crop.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-6xl group-hover:scale-110 transition-transform duration-300">
                        🌾
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-80" />

                    <span
                      className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-extrabold shadow ${stockBadge.cls}`}
                    >
                      {stockBadge.text}
                    </span>

                    {crop.category && (
                      <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-white/90 text-green-900 text-xs font-bold shadow">
                        {crop.category}
                      </span>
                    )}

                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                      <span className="px-3 py-1 rounded-xl bg-green-950/80 backdrop-blur-sm font-extrabold text-base text-yellow-300 border border-white/15">
                        ₹{crop.price}
                        <span className="text-xs font-normal text-green-100">/kg</span>
                      </span>
                      <span className="text-xs font-semibold bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                        Quick View
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <h2 className="text-xl font-extrabold text-green-900 group-hover:text-yellow-600 transition-colors">
                        {crop.name}
                      </h2>

                      <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                        {crop.description || "Fresh seasonal produce straight from local fields."}
                      </p>

                      {crop.farmer?.name && (
                        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-green-800 font-medium">
                          <span className="inline-flex items-center gap-1.5">
                            <FaUserTie className="text-yellow-600" /> {crop.farmer.name}
                          </span>
                          {crop.farmer.farmerDetails?.location && (
                            <span className="inline-flex items-center gap-1 text-gray-500">
                              <FaMapMarkerAlt className="text-green-600" />
                              {crop.farmer.farmerDetails.location}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {role === "customer" ? (
                      <div className="pt-3 border-t border-green-100">
                        {inCartQty === 0 ? (
                          <Motion.button
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            disabled={qty <= 0}
                            onClick={() => updateCartQty(crop, 1)}
                            className="w-full py-2.5 bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white text-sm font-bold rounded-xl shadow hover:shadow-md transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {qty > 0 ? "Add to Basket" : "Out of Stock"}
                          </Motion.button>
                        ) : (
                          <div className="flex items-center justify-between bg-lime-50 border border-green-200 rounded-xl p-1.5">
                            <button
                              type="button"
                              onClick={() => updateCartQty(crop, -1)}
                              className="w-8 h-8 rounded-lg bg-white border border-green-200 text-green-900 flex items-center justify-center hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <FaMinus className="text-xs" />
                            </button>
                            <span className="text-sm font-extrabold text-green-900">
                              {inCartQty} kg • ₹{inCartQty * Number(crop.price)}
                            </span>
                            <button
                              type="button"
                              disabled={inCartQty >= qty}
                              onClick={() => updateCartQty(crop, 1)}
                              className="w-8 h-8 rounded-lg bg-green-700 text-white flex items-center justify-center hover:bg-green-800 transition cursor-pointer disabled:opacity-40"
                              aria-label="Increase quantity"
                            >
                              <FaPlus className="text-xs" />
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setQuickViewCrop(crop)}
                        className="w-full py-2 rounded-xl bg-lime-50 hover:bg-yellow-50 border border-green-200 text-green-900 text-xs font-bold transition cursor-pointer"
                      >
                        View Crop Details
                      </button>
                    )}
                  </div>
                </Motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Mobile/Scroll Basket Trigger for Customers */}
      <AnimatePresence>
        {role === "customer" && cartItems.length > 0 && !drawerOpen && (
          <Motion.button
            type="button"
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setDrawerOpen(true)}
            className="fixed bottom-6 right-6 z-40 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-green-800 to-green-700 text-white shadow-2xl border-2 border-yellow-400 flex items-center gap-3 font-extrabold text-sm cursor-pointer"
          >
            <FaShoppingBasket className="text-yellow-400 text-lg" />
            <span>
              {totalKg} kg • ₹{cartTotal.toLocaleString("en-IN")}
            </span>
          </Motion.button>
        )}
      </AnimatePresence>

      {/* Quick View Crop Modal */}
      <AnimatePresence>
        {quickViewCrop && (
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickViewCrop(null)}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <Motion.div
              initial={{ scale: 0.92, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-green-100"
            >
              <div className="relative h-60 bg-lime-100">
                {quickViewCrop.cropImage ? (
                  <img
                    src={`${BASE_URL}${quickViewCrop.cropImage}`}
                    alt={quickViewCrop.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-7xl">
                    🌾
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setQuickViewCrop(null)}
                  aria-label="Close modal"
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-gray-800 flex items-center justify-center shadow hover:bg-white cursor-pointer"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-2xl font-extrabold text-green-900">
                      {quickViewCrop.name}
                    </h3>
                    {quickViewCrop.category && (
                      <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-green-100 text-green-800 text-xs font-bold">
                        {quickViewCrop.category}
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-extrabold text-yellow-600">
                      ₹{quickViewCrop.price}
                      <span className="text-xs text-gray-500 font-medium">/kg</span>
                    </div>
                    <div className="text-xs text-green-700 font-semibold">
                      {quickViewCrop.quantity} kg available
                    </div>
                  </div>
                </div>

                <p className="text-sm text-gray-600 leading-relaxed">
                  {quickViewCrop.description || "Fresh seasonal produce straight from local fields."}
                </p>

                {quickViewCrop.farmer?.name && (
                  <div className="p-3.5 rounded-2xl bg-lime-50 border border-green-100 text-xs text-green-900 flex flex-wrap gap-4">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <FaUserTie className="text-yellow-600" /> Farmer: {quickViewCrop.farmer.name}
                    </span>
                    {quickViewCrop.farmer.farmerDetails?.location && (
                      <span className="inline-flex items-center gap-1 text-gray-600">
                        <FaMapMarkerAlt className="text-green-600" />
                        {quickViewCrop.farmer.farmerDetails.location}
                      </span>
                    )}
                  </div>
                )}

                {role === "customer" && Number(quickViewCrop.quantity) > 0 && (
                  <div className="flex gap-2 pt-2">
                    {[1, 5].map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => updateCartQty(quickViewCrop, amount)}
                        className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white text-sm font-bold shadow cursor-pointer"
                      >
                        + Add {amount} kg
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>

      {/* Slide-Out Harvest Basket Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end"
          >
            <Motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between"
            >
              <div className="p-6 bg-gradient-to-r from-green-900 to-green-700 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-extrabold flex items-center gap-2">
                    <FaShoppingBasket className="text-yellow-400" /> Harvest Basket
                  </h3>
                  <p className="text-xs text-green-200 mt-0.5">
                    {totalKg} kg across {cartItems.length}{" "}
                    {cartItems.length === 1 ? "item" : "items"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close basket"
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {cartItems.length === 0 ? (
                  <div className="text-center py-16 text-gray-500 space-y-2">
                    <div className="text-5xl">🧺</div>
                    <p className="font-semibold text-green-900">Your basket is empty</p>
                    <p className="text-xs">Add fresh crops from the marketplace to get started.</p>
                  </div>
                ) : (
                  cartItems.map(({ crop, qty }) => (
                    <div
                      key={crop._id}
                      className="p-3.5 rounded-2xl border border-green-100 bg-lime-50/50 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-green-900 truncate">{crop.name}</div>
                        <div className="text-xs text-gray-600">
                          ₹{crop.price}/kg × {qty} kg ={" "}
                          <span className="font-bold text-green-800">
                            ₹{(Number(crop.price) * qty).toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateCartQty(crop, -1)}
                          className="w-7 h-7 rounded-lg bg-white border border-green-200 flex items-center justify-center text-xs cursor-pointer"
                        >
                          <FaMinus />
                        </button>
                        <span className="w-7 text-center text-sm font-bold">{qty}</span>
                        <button
                          type="button"
                          disabled={qty >= Number(crop.quantity)}
                          onClick={() => updateCartQty(crop, 1)}
                          className="w-7 h-7 rounded-lg bg-green-700 text-white flex items-center justify-center text-xs disabled:opacity-40 cursor-pointer"
                        >
                          <FaPlus />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(crop._id)}
                          aria-label={`Remove ${crop.name}`}
                          className="w-7 h-7 rounded-lg text-red-500 hover:bg-red-50 flex items-center justify-center text-xs cursor-pointer"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))
                )}

              </div>

              {cartItems.length > 0 && (
                <div className="p-5 border-t border-green-100 bg-gray-50 space-y-3">
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span>₹{cartTotal.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Delivery ({cartTotal >= 500 ? "Free above ₹500" : "Standard"})</span>
                      <span className={deliveryFee === 0 ? "text-green-700 font-bold" : ""}>
                        {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-base font-extrabold text-green-900 pt-1 border-t border-gray-200">
                      <span>Total Payable</span>
                      <span className="text-xl text-green-800">
                        ₹{grandTotal.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCart({})}
                      className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-100 cursor-pointer"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={openCheckout}
                      className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white font-bold text-sm shadow cursor-pointer inline-flex items-center justify-center gap-2"
                    >
                      Proceed to Checkout <FaArrowRight className="text-xs" />
                    </button>
                  </div>
                </div>
              )}
            </Motion.aside>
          </Motion.div>
        )}
      </AnimatePresence>

      {/* Checkout & Real Razorpay Payment Modal */}
      <AnimatePresence>
        {checkoutOpen && (
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !placingOrder && setCheckoutOpen(false)}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          >
            <Motion.div
              initial={{ scale: 0.94, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-green-100 my-8"
            >
              <div className="p-6 bg-gradient-to-r from-green-900 via-green-800 to-lime-700 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-extrabold flex items-center gap-2">
                    {placedOrder ? (
                      <>
                        <FaCheckCircle className="text-yellow-400" /> Order Confirmed!
                      </>
                    ) : (
                      <>
                        <FaLock className="text-yellow-400 text-base" /> Secure AgriStore Checkout
                      </>
                    )}
                  </h3>
                  <p className="text-xs text-green-100 mt-0.5">
                    {placedOrder
                      ? `Order #${placedOrder.orderNumber}`
                      : `${totalKg} kg farm-fresh produce • Total ₹${grandTotal.toLocaleString("en-IN")}`}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={placingOrder}
                  onClick={() => setCheckoutOpen(false)}
                  aria-label="Close checkout"
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer disabled:opacity-50"
                >
                  <FaTimes />
                </button>
              </div>

              {placedOrder ? (
                <div className="p-6 sm:p-8 space-y-5">
                  <div className="rounded-2xl bg-lime-50 border border-green-200 p-5 text-center space-y-2">
                    <div className="text-4xl">🌾</div>
                    <h4 className="text-xl font-extrabold text-green-900">
                      Thank you for supporting local farmers!
                    </h4>
                    <p className="text-sm text-gray-600">
                      Your order{" "}
                      <span className="font-bold text-green-900">{placedOrder.orderNumber}</span> has
                      been confirmed.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                      <div className="text-xs text-gray-500 font-semibold uppercase">Payment</div>
                      <div className="font-bold text-green-900 mt-0.5 uppercase">
                        {placedOrder.paymentMethod} •{" "}
                        <span
                          className={
                            placedOrder.paymentStatus === "paid"
                              ? "text-green-700"
                              : "text-amber-700"
                          }
                        >
                          {placedOrder.paymentStatus}
                        </span>
                      </div>
                      {placedOrder.paymentDetails?.razorpayPaymentId && (
                        <div className="text-xs text-gray-500 mt-0.5 font-mono truncate">
                          Payment ID: {placedOrder.paymentDetails.razorpayPaymentId}
                        </div>
                      )}
                    </div>

                    <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                      <div className="text-xs text-gray-500 font-semibold uppercase">
                        Total Amount
                      </div>
                      <div className="text-xl font-extrabold text-green-900 mt-0.5">
                        ₹{placedOrder.totalAmount?.toLocaleString("en-IN")}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        Delivering to: {placedOrder.shippingAddress?.address}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                      to="/customer-dashboard"
                      onClick={() => setCheckoutOpen(false)}
                      className="flex-1 py-3 rounded-xl bg-gradient-to-r from-green-700 to-green-600 text-white font-bold text-sm text-center inline-flex items-center justify-center gap-2 shadow"
                    >
                      <FaReceipt /> Track in My Orders
                    </Link>
                    <button
                      type="button"
                      onClick={() => setCheckoutOpen(false)}
                      className="px-5 py-3 rounded-xl bg-lime-100 hover:bg-lime-200 text-green-900 font-bold text-sm cursor-pointer"
                    >
                      Continue Shopping
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleCheckoutSubmit}
                  className="p-6 space-y-5 max-h-[80vh] overflow-y-auto"
                >
                  {checkoutError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                      {checkoutError}
                    </div>
                  )}

                  {/* Delivery Details */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-extrabold uppercase tracking-wider text-green-900">
                      1. Delivery Details
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Recipient Full Name"
                        value={shipping.name}
                        onChange={(e) => setShipping({ ...shipping, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-green-200 bg-lime-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      />
                      <input
                        type="tel"
                        required
                        placeholder="Contact Number"
                        value={shipping.contact}
                        onChange={(e) => setShipping({ ...shipping, contact: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-green-200 bg-lime-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      />
                    </div>
                    <textarea
                      required
                      rows="2"
                      placeholder="Full Delivery Address (House, Street, City, Pincode)"
                      value={shipping.address}
                      onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-green-200 bg-lime-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none"
                    />
                  </div>

                  {/* Payment Method Selector */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-extrabold uppercase tracking-wider text-green-900">
                      2. Payment Method
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentMethod("razorpay");
                          setCheckoutError("");
                        }}
                        className={`p-3.5 rounded-2xl border-2 text-left transition flex items-center gap-3 cursor-pointer ${
                          paymentMethod === "razorpay"
                            ? "bg-green-700 text-white border-green-700 shadow"
                            : "bg-lime-50/50 text-green-900 border-green-200 hover:border-yellow-400"
                        }`}
                      >
                        <span
                          className={`p-2.5 rounded-xl text-base shrink-0 ${
                            paymentMethod === "razorpay"
                              ? "bg-yellow-400 text-green-950"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          <FaCreditCard />
                        </span>
                        <span>
                          <span className="block font-bold text-sm">Razorpay Online</span>
                          <span
                            className={`block text-[11px] ${
                              paymentMethod === "razorpay" ? "text-green-100" : "text-gray-500"
                            }`}
                          >
                            UPI, Cards, Netbanking &amp; Wallets
                          </span>
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPaymentMethod("cod");
                          setCheckoutError("");
                        }}
                        className={`p-3.5 rounded-2xl border-2 text-left transition flex items-center gap-3 cursor-pointer ${
                          paymentMethod === "cod"
                            ? "bg-green-700 text-white border-green-700 shadow"
                            : "bg-lime-50/50 text-green-900 border-green-200 hover:border-yellow-400"
                        }`}
                      >
                        <span
                          className={`p-2.5 rounded-xl text-base shrink-0 ${
                            paymentMethod === "cod"
                              ? "bg-yellow-400 text-green-950"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          <FaMoneyBillWave />
                        </span>
                        <span>
                          <span className="block font-bold text-sm">Cash on Delivery</span>
                          <span
                            className={`block text-[11px] ${
                              paymentMethod === "cod" ? "text-green-100" : "text-gray-500"
                            }`}
                          >
                            Pay at your doorstep
                          </span>
                        </span>
                      </button>
                    </div>

                    {paymentMethod === "razorpay" ? (
                      <div
                        className={`p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
                          razorpayEnabled
                            ? "bg-lime-50 border-green-200 text-green-900"
                            : "bg-amber-50 border-amber-200 text-amber-900"
                        }`}
                      >
                        <FaShieldAlt className="mt-0.5 shrink-0 text-sm" />
                        <span>
                          {razorpayEnabled
                            ? "You will be redirected to Razorpay's secure checkout to pay via UPI, Debit/Credit Card, Netbanking, or Wallets. Payment signature is verified on the server."
                            : "Razorpay server keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env to enable online payments, or choose Cash on Delivery."}
                        </span>
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-2xl bg-yellow-50 border border-yellow-200 text-xs text-yellow-900">
                        💵 Pay cash or scan UPI at your doorstep once your farm produce arrives.
                      </div>
                    )}
                  </div>

                  {/* Order Summary */}
                  <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-1.5 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Items ({totalKg} kg)</span>
                      <span>₹{cartTotal.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Delivery Fee</span>
                      <span>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</span>
                    </div>
                    <div className="flex justify-between font-extrabold text-green-900 text-base pt-1 border-t border-gray-200">
                      <span>Total Amount</span>
                      <span>₹{grandTotal.toLocaleString("en-IN")}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={placingOrder}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white font-extrabold text-sm shadow-lg cursor-pointer disabled:opacity-60"
                  >
                    {placingOrder
                      ? "Processing..."
                      : paymentMethod === "razorpay"
                      ? `Pay ₹${grandTotal.toLocaleString("en-IN")} with Razorpay`
                      : `Place Order (₹${grandTotal.toLocaleString("en-IN")} COD)`}
                  </button>
                </form>
              )}
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
