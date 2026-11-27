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
  FaSeedling,
  FaShoppingBasket,
  FaUserShield,
} from "react-icons/fa";
import api, { getErrorMessage } from "../utils/api";
import { saveAuth } from "../utils/auth";

const roles = [
  {
    key: "farmer",
    label: "Farmer",
    subtitle: "Manage crops",
    icon: FaSeedling,
    highlights: [
      "Add, update, and manage your crop listings with photos",
      "Keep your farm contact & location profile up to date",
      "Reach local buyers directly through AgriStore",
    ],
  },
  {
    key: "customer",
    label: "Customer",
    subtitle: "Shop produce",
    icon: FaShoppingBasket,
    highlights: [
      "Browse fresh, seasonal crops directly from local farmers",
      "Search by crop, category, or farm location in AgriStore",
      "Manage your contact and delivery address in your dashboard",
    ],
  },
  {
    key: "admin",
    label: "Admin",
    subtitle: "Platform control",
    icon: FaUserShield,
    highlights: [
      "Review and approve newly registered farmers and customers",
      "Monitor registered accounts across all platform roles",
      "Keep the AgriZONE marketplace trusted and moderated",
    ],
  },
];

const inputClass =
  "w-full pl-10 pr-4 py-2.5 border border-green-200 bg-lime-50/60 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-green-500 transition";

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [role, setRole] = useState("farmer");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const activeRole = roles.find((r) => r.key === role) || roles[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { ...form, role });
      saveAuth(res.data);

      const userRole = res.data.user?.role;
      if (userRole === "admin") navigate("/admin-dashboard");
      else if (userRole === "farmer") navigate("/farmer-dashboard");
      else navigate("/customer-dashboard");
    } catch (err) {
      setError(getErrorMessage(err, "Login failed"));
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
        {/* Left Brand & Portal Highlights Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-green-900 via-green-800 to-lime-700 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-yellow-400/15 blur-xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-12 w-48 h-48 rounded-full bg-lime-300/15 blur-xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-semibold tracking-wide text-yellow-300">
              <FaLeaf /> AgriZONE Portal
            </div>

            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
                Welcome Back to{" "}
                <span className="text-yellow-400">AgriZONE</span>
              </h1>
              <p className="mt-3 text-sm sm:text-base text-green-100 leading-relaxed">
                Sign in to access your personalized dashboard and continue growing with our farming community.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/15 space-y-3">
              <div className="flex items-center gap-2 text-yellow-300 font-semibold text-sm uppercase tracking-wider">
                <activeRole.icon /> {activeRole.label} Portal
              </div>
              <ul className="space-y-2.5 text-sm text-green-50">
                {activeRole.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <FaCheckCircle className="text-yellow-400 mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="relative z-10 mt-8 pt-6 border-t border-white/15 text-xs sm:text-sm text-green-100">
            Select the role matching your registered account before signing in.
          </div>
        </div>

        {/* Right Login Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-green-900">
              Sign In to <span className="text-yellow-600">Continue</span>
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Choose your role and enter your credentials below.
            </p>
          </div>

          {/* Role Selector Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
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
                  className={`text-left p-3 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-3 ${
                    isSelected
                      ? "bg-green-700 text-white border-green-700 shadow-md"
                      : "bg-lime-50/50 text-green-900 border-green-200 hover:border-yellow-400 hover:bg-yellow-50/50"
                  }`}
                >
                  <span
                    className={`p-2 rounded-xl text-base shrink-0 ${
                      isSelected ? "bg-yellow-400 text-green-950" : "bg-green-100 text-green-700"
                    }`}
                  >
                    <Icon />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-sm">{r.label}</span>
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

          <form onSubmit={handleSubmit} className="space-y-4">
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
                  className="w-full pl-10 pr-11 py-2.5 border border-green-200 bg-lime-50/60 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-green-500 transition"
                  placeholder="Enter your password"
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

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all cursor-pointer disabled:opacity-60"
            >
              {loading ? "Signing in..." : `Login as ${activeRole.label}`}
            </button>
          </form>

          <p className="text-sm text-center text-gray-600 mt-6">
            Don’t have an account?{" "}
            <Link to="/register" className="text-green-700 font-semibold hover:text-yellow-600 hover:underline">
              Register here
            </Link>
          </p>
        </div>
      </Motion.div>
    </div>
  );
};

export default Login;
