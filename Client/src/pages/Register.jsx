import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import {
  FaCheckCircle,
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaLeaf,
  FaLock,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaSeedling,
  FaShoppingBasket,
  FaUser,
} from "react-icons/fa";
import api, { getErrorMessage } from "../utils/api";

const roles = [
  {
    key: "farmer",
    label: "Farmer",
    subtitle: "List harvests & reach buyers",
    icon: FaSeedling,
    perks: [
      "List crops with photos, pricing, and stock quantity",
      "Manage your farm profile and listings in one dashboard",
      "Connect directly with local customers on AgriStore",
    ],
  },
  {
    key: "customer",
    label: "Customer",
    subtitle: "Shop fresh local produce",
    icon: FaShoppingBasket,
    perks: [
      "Browse fresh, seasonal crops straight from verified farmers",
      "Filter by category, farm location, and availability",
      "Support sustainable, community-driven agriculture",
    ],
  },
];

const inputClass =
  "w-full pl-10 pr-4 py-2.5 border border-green-200 bg-lime-50/60 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-green-500 transition";

const Register = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [role, setRole] = useState("farmer");
  const [farmerDetails, setFarmerDetails] = useState({ location: "", contact: "" });
  const [customerDetails, setCustomerDetails] = useState({ contact: "", address: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const activeRole = roles.find((r) => r.key === role) || roles[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const payload = {
      ...form,
      role,
      ...(role === "farmer" && { farmerDetails }),
      ...(role === "customer" && { customerDetails }),
    };

    try {
      const res = await api.post("/auth/register", payload);
      setSuccess(res.data?.message || "Registration successful. Redirecting to login...");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(getErrorMessage(err, "Registration failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-lime-100 via-yellow-50 to-white flex items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <Motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-5xl bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-green-100 overflow-hidden grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Left Brand & Role Benefits Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-green-900 via-green-800 to-lime-700 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-yellow-400/15 blur-xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-12 w-48 h-48 rounded-full bg-lime-300/15 blur-xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-semibold tracking-wide text-yellow-300">
              <FaLeaf /> AgriZONE Community
            </div>

            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
                Cultivate Growth with{" "}
                <span className="text-yellow-400">AgriZONE</span>
              </h1>
              <p className="mt-3 text-sm sm:text-base text-green-100 leading-relaxed">
                Join farmers and buyers building a transparent, sustainable agricultural marketplace.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/15 space-y-3">
              <div className="flex items-center gap-2 text-yellow-300 font-semibold text-sm uppercase tracking-wider">
                <activeRole.icon /> {activeRole.label} Benefits
              </div>
              <ul className="space-y-2.5 text-sm text-green-50">
                {activeRole.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2.5">
                    <FaCheckCircle className="text-yellow-400 mt-0.5 shrink-0" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="relative z-10 mt-8 pt-6 border-t border-white/15 text-xs sm:text-sm text-green-100">
            New accounts are reviewed by an administrator before first login.
          </div>
        </div>

        {/* Right Registration Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-green-900">
              Create Your <span className="text-yellow-600">Account</span>
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Choose your role and fill in your details to get started.
            </p>
          </div>

          {/* Role Selector Cards */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {roles.map((r) => {
              const Icon = r.icon;
              const isSelected = role === r.key;
              return (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => {
                    setRole(r.key);
                    setError("");
                  }}
                  className={`text-left p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3 ${
                    isSelected
                      ? "bg-green-700 text-white border-green-700 shadow-md"
                      : "bg-lime-50/50 text-green-900 border-green-200 hover:border-yellow-400 hover:bg-yellow-50/50"
                  }`}
                >
                  <span
                    className={`p-2 rounded-xl text-lg shrink-0 ${
                      isSelected ? "bg-yellow-400 text-green-950" : "bg-green-100 text-green-700"
                    }`}
                  >
                    <Icon />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-sm sm:text-base">{r.label}</span>
                    <span
                      className={`block text-xs truncate ${
                        isSelected ? "text-green-100" : "text-gray-500"
                      }`}
                    >
                      {r.subtitle}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-green-900 mb-1">
                Full Name
              </label>
              <div className="relative">
                <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-600 text-sm" />
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className={inputClass}
                  placeholder="Enter your full name"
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
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  className={inputClass}
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-green-900 mb-1">
                Password
              </label>
              <div className="relative">
                <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-600 text-sm" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  minLength={6}
                  className="w-full pl-10 pr-11 py-2.5 border border-green-200 bg-lime-50/60 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-green-500 transition"
                  placeholder="Minimum 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-green-700 cursor-pointer"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {role === "farmer" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-green-900 mb-1">
                    Contact Number <span className="text-xs font-normal text-gray-400">(optional)</span>
                  </label>
                  <div className="relative">
                    <FaPhoneAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-600 text-sm" />
                    <input
                      type="text"
                      value={farmerDetails.contact}
                      onChange={(e) =>
                        setFarmerDetails({ ...farmerDetails, contact: e.target.value })
                      }
                      className={inputClass}
                      placeholder="Phone number"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-green-900 mb-1">
                    Farm Location <span className="text-xs font-normal text-gray-400">(optional)</span>
                  </label>
                  <div className="relative">
                    <FaMapMarkerAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-600 text-sm" />
                    <input
                      type="text"
                      value={farmerDetails.location}
                      onChange={(e) =>
                        setFarmerDetails({ ...farmerDetails, location: e.target.value })
                      }
                      className={inputClass}
                      placeholder="Village / City"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-green-900 mb-1">
                    Contact Number <span className="text-xs font-normal text-gray-400">(optional)</span>
                  </label>
                  <div className="relative">
                    <FaPhoneAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-600 text-sm" />
                    <input
                      type="text"
                      value={customerDetails.contact}
                      onChange={(e) =>
                        setCustomerDetails({ ...customerDetails, contact: e.target.value })
                      }
                      className={inputClass}
                      placeholder="Phone number"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-green-900 mb-1">
                    Delivery Address <span className="text-xs font-normal text-gray-400">(optional)</span>
                  </label>
                  <div className="relative">
                    <FaMapMarkerAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-600 text-sm" />
                    <input
                      type="text"
                      value={customerDetails.address}
                      onChange={(e) =>
                        setCustomerDetails({ ...customerDetails, address: e.target.value })
                      }
                      className={inputClass}
                      placeholder="Your address"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all cursor-pointer disabled:opacity-60"
            >
              {loading ? "Creating Account..." : `Register as ${activeRole.label}`}
            </button>
          </form>

          <p className="text-sm text-center text-gray-600 mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-green-700 font-semibold hover:text-yellow-600 hover:underline">
              Login here
            </Link>
          </p>
        </div>
      </Motion.div>
    </div>
  );
};

export default Register;
