import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import {
  FaBars,
  FaTimes,
  FaLeaf,
  FaSun,
  FaMoon,
  FaPhoneAlt,
  FaStore,
  FaHome,
  FaSignInAlt,
  FaUserPlus,
  FaTachometerAlt,
  FaSignOutAlt,
  FaSeedling,
} from "react-icons/fa";
import {
  AnimatePresence,
  motion as Motion,
  useScroll,
  useSpring,
} from "framer-motion";
import { clearAuth, getRole, getToken, getUser } from "../utils/auth";

const VALID_ROLES = ["farmer", "customer", "admin"];

const getCurrentAgriSeason = () => {
  const month = new Date().getMonth() + 1; // 1..12
  if (month >= 6 && month <= 10) {
    return {
      name: "Monsoon",
      icon: "🌧️",
      tip: "Monsoon sowing window — ideal for rice, soybean & turmeric.",
    };
  }
  if (month >= 3 && month <= 5) {
    return {
      name: "Summer",
      icon: "☀️",
      tip: "Summer harvest window — great for watermelon, moong & corn.",
    };
  }
  return {
    name: "Winter",
    icon: "❄️",
    tip: "Winter crop window — prime season for wheat, chana & onion.",
  };
};

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showSeasonTip, setShowSeasonTip] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const headerRef = useRef(null);

  const { scrollYProgress } = useScroll();
  const progressScaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  const token = getToken();
  const role = getRole();
  const user = getUser();
  const isLoggedIn = Boolean(token && VALID_ROLES.includes(role));
  const season = getCurrentAgriSeason();

  useEffect(() => {
    setMobileOpen(false);
    setShowSeasonTip(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setShowSeasonTip(false);
      }
    };
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMobileOpen(false);
        setShowSeasonTip(false);
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    let lastScroll = window.pageYOffset;
    const onScroll = () => {
      const currentScroll = window.pageYOffset;
      if (currentScroll < 0) return;
      setIsScrolled(currentScroll > 16);
      setShowNavbar(mobileOpen || lastScroll > currentScroll || currentScroll < 100);
      lastScroll = currentScroll;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileOpen]);

  useEffect(() => {
    const background = document.body;
    if (darkMode) {
      background.classList.add("dark-background");
      background.classList.remove("light-background");
    } else {
      background.classList.add("light-background");
      background.classList.remove("dark-background");
    }
  }, [darkMode]);

  const handleLogout = () => {
    clearAuth();
    setMobileOpen(false);
    navigate("/login");
  };

  const navItems = [
    { path: "/", label: "Home", icon: FaHome },
    { path: "/about", label: "About", icon: FaLeaf },
    { path: "/contact", label: "Contact", icon: FaPhoneAlt },
    { path: "/store", label: "AgriStore", icon: FaStore },
  ];

  const isRouteActive = (path) =>
    path === "/"
      ? location.pathname === "/" || location.pathname.toLowerCase() === "/home"
      : location.pathname.toLowerCase() === path.toLowerCase();

  return (
    <Motion.header
      ref={headerRef}
      className={`sticky top-0 z-50 w-full backdrop-blur-xl transition-all duration-300 ${
        darkMode
          ? "bg-gray-950/90 text-white border-b border-gray-800"
          : isScrolled
          ? "bg-white/95 text-green-950 shadow-lg border-b border-green-100"
          : "bg-white/80 text-green-950 shadow-sm border-b border-green-200/70"
      } ${showNavbar ? "translate-y-0" : "-translate-y-full"}`}
      role="banner"
      aria-label="Main Navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        {/* Brand + Interactive Season Pulse Pill */}
        <div className="flex items-center gap-3 shrink-0 relative">
          <NavLink
            to="/"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2 whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 rounded-lg group"
          >
            <Motion.span
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-green-700 to-lime-600 text-lg shadow-md"
              animate={{ rotate: [0, 8, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              whileHover={{ scale: 1.1, rotate: 12 }}
            >
              🌾
            </Motion.span>
            <span>
              Agri
              <span className="bg-gradient-to-r from-yellow-500 to-amber-600 bg-clip-text text-transparent">
                ZONE
              </span>
            </span>
          </NavLink>

          {/* Unique Feature: Live Seasonal Crop Pulse Pill */}
          <div className="relative hidden sm:block">
            <Motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setShowSeasonTip((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                darkMode
                  ? "bg-green-900/60 border-green-700 text-lime-300 hover:bg-green-900"
                  : "bg-lime-100/90 border-green-200 text-green-900 hover:border-yellow-400"
              }`}
              title="View current farming season tip"
            >
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span>{season.icon}</span>
              <span>{season.name} Season</span>
            </Motion.button>

            <AnimatePresence>
              {showSeasonTip && (
                <Motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.18 }}
                  className={`absolute left-0 mt-2.5 w-72 rounded-2xl p-4 shadow-2xl border z-50 ${
                    darkMode
                      ? "bg-gray-900 border-gray-700 text-gray-100"
                      : "bg-white border-green-200 text-gray-800"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-yellow-600 mb-1">
                    <FaSeedling /> {season.name} Window Active
                  </div>
                  <p className="text-xs leading-relaxed opacity-90">{season.tip}</p>
                </Motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Desktop Navigation (lg and above) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-1.5 xl:gap-2 text-sm xl:text-base font-semibold"
        >
          {navItems.map((item) => {
            const { path, label } = item;
            const Icon = item.icon;
            const active = isRouteActive(path);
            return (
              <NavLink
                key={path}
                to={path}
                className={`relative px-3.5 py-2 rounded-xl flex items-center gap-2 whitespace-nowrap transition-colors ${
                  active
                    ? "text-white"
                    : darkMode
                    ? "text-gray-200 hover:text-yellow-300 hover:bg-white/5"
                    : "text-green-900 hover:text-green-700 hover:bg-lime-100/70"
                }`}
              >
                {active && (
                  <Motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-green-700 to-green-600 shadow-md -z-10"
                  />
                )}
                <Icon className={active ? "text-yellow-300 text-sm" : "text-green-600 text-sm"} />
                <span>{label}</span>
              </NavLink>
            );
          })}

          <div
            className={`h-6 w-px mx-1.5 ${
              darkMode ? "bg-gray-700" : "bg-green-200"
            }`}
            aria-hidden="true"
          />

          {isLoggedIn ? (
            <div className="flex items-center gap-2">
              {user?.name && (
                <span
                  className={`hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    darkMode
                      ? "bg-gray-900 border-gray-700 text-lime-300"
                      : "bg-lime-50 border-green-200 text-green-900"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-lime-500" />
                  {user.name.split(" ")[0]}
                </span>
              )}

              <Motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
                <NavLink
                  to={`/${role}-dashboard`}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white flex items-center gap-2 whitespace-nowrap shadow-md transition"
                >
                  <FaTachometerAlt className="text-yellow-300 text-sm" />
                  <span>Dashboard</span>
                </NavLink>
              </Motion.div>

              <Motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleLogout}
                className={`px-3.5 py-2 rounded-xl flex items-center gap-1.5 whitespace-nowrap border transition cursor-pointer ${
                  darkMode
                    ? "border-red-500/40 text-red-300 hover:bg-red-500/15"
                    : "border-red-200 text-red-600 hover:bg-red-50"
                }`}
              >
                <FaSignOutAlt className="text-sm" />
                <span>Logout</span>
              </Motion.button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <NavLink
                to="/login"
                className={`px-3.5 py-2 rounded-xl flex items-center gap-1.5 whitespace-nowrap border transition ${
                  isRouteActive("/login")
                    ? "bg-green-700 text-white border-green-700 shadow"
                    : darkMode
                    ? "border-gray-700 text-gray-200 hover:border-yellow-400"
                    : "border-green-200 text-green-900 hover:border-yellow-400 hover:bg-yellow-50/60"
                }`}
              >
                <FaSignInAlt className="text-sm" />
                <span>Login</span>
              </NavLink>

              <Motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
                <NavLink
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-yellow-400 to-lime-400 hover:from-yellow-300 hover:to-lime-300 text-green-950 font-extrabold flex items-center gap-1.5 whitespace-nowrap shadow-md transition"
                >
                  <FaUserPlus className="text-sm" />
                  <span>Register</span>
                </NavLink>
              </Motion.div>
            </div>
          )}

          {/* Animated Dark Mode Toggle */}
          <Motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => setDarkMode((prev) => !prev)}
            aria-label="Toggle Dark Mode"
            className={`ml-1.5 w-10 h-10 rounded-xl flex items-center justify-center border transition cursor-pointer shrink-0 ${
              darkMode
                ? "bg-gray-800 border-gray-700 text-yellow-400 hover:bg-gray-700"
                : "bg-lime-50 border-green-200 text-green-900 hover:border-yellow-400"
            }`}
          >
            <AnimatePresence mode="wait">
              <Motion.span
                key={darkMode ? "sun" : "moon"}
                initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.2 }}
              >
                {darkMode ? <FaSun /> : <FaMoon />}
              </Motion.span>
            </AnimatePresence>
          </Motion.button>
        </nav>

        {/* Mobile / Tablet Controls */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <Motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => setDarkMode((prev) => !prev)}
            aria-label="Toggle Dark Mode"
            className={`w-10 h-10 rounded-xl flex items-center justify-center border transition cursor-pointer ${
              darkMode
                ? "bg-gray-800 border-gray-700 text-yellow-400"
                : "bg-lime-50 border-green-200 text-green-900"
            }`}
          >
            {darkMode ? <FaSun /> : <FaMoon />}
          </Motion.button>

          <Motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl border focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 transition cursor-pointer ${
              darkMode
                ? "bg-gray-800 border-gray-700 text-white hover:bg-gray-700"
                : "bg-green-50 border-green-200 text-green-900 hover:bg-green-100"
            }`}
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <FaTimes /> : <FaBars />}
          </Motion.button>
        </div>
      </div>

      {/* Live Scroll Progress Hairline Along Navbar Bottom */}
      <Motion.div
        style={{ scaleX: progressScaleX }}
        className="h-[2.5px] w-full bg-gradient-to-r from-green-600 via-lime-500 to-yellow-400 origin-left pointer-events-none"
      />

      {/* Mobile / Tablet Staggered Dropdown Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <Motion.nav
            aria-label="Mobile Navigation"
            className={`lg:hidden absolute top-full left-0 right-0 max-h-[calc(100vh-4.5rem)] overflow-y-auto ${
              darkMode
                ? "bg-gray-950/95 text-white border-b border-gray-800"
                : "bg-gradient-to-b from-green-900 to-green-950 text-white border-b border-green-800"
            } px-5 py-5 shadow-2xl backdrop-blur-xl flex flex-col gap-2.5 text-base font-semibold z-50`}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {/* Mobile Season Status Strip */}
            <div className="mb-1 px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-yellow-300 flex items-center gap-1.5">
                <span>{season.icon}</span> {season.name} Season
              </span>
              <span className="text-green-200 truncate">{season.tip}</span>
            </div>

            {navItems.map((item, idx) => {
              const { path, label } = item;
              const Icon = item.icon;
              const active = isRouteActive(path);
              return (
                <Motion.div
                  key={path}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.2 }}
                >
                  <NavLink
                    to={path}
                    onClick={() => setMobileOpen(false)}
                    className={`w-full px-4 py-2.5 rounded-xl flex items-center gap-3 transition ${
                      active
                        ? "bg-yellow-400 text-green-950 font-bold shadow"
                        : "bg-white/5 hover:bg-white/10 text-white"
                    }`}
                  >
                    <Icon />
                    <span>{label}</span>
                  </NavLink>
                </Motion.div>
              );
            })}

            <div className="h-px bg-white/15 my-1" />

            {isLoggedIn ? (
              <div className="grid grid-cols-2 gap-2.5">
                <NavLink
                  to={`/${role}-dashboard`}
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-lime-400 text-green-950 font-bold flex items-center justify-center gap-2"
                >
                  <FaTachometerAlt /> Dashboard
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2.5 rounded-xl bg-red-500/20 border border-red-400/40 text-red-200 font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <NavLink
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-bold flex items-center justify-center gap-2"
                >
                  <FaSignInAlt /> Login
                </NavLink>
                <NavLink
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-yellow-400 to-lime-400 text-green-950 font-extrabold flex items-center justify-center gap-2"
                >
                  <FaUserPlus /> Register
                </NavLink>
              </div>
            )}
          </Motion.nav>
        )}
      </AnimatePresence>
    </Motion.header>
  );
};

export default Navbar;
