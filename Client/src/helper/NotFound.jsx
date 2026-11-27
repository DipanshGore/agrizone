import { Link, useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { FaArrowLeft, FaHome, FaLeaf, FaStore } from "react-icons/fa";
import NotfoundImg from "../assets/Notfound.jpg";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-gradient-to-tr from-lime-100 via-yellow-50 to-white flex items-center justify-center px-4 py-10 sm:px-6 lg:px-8 relative overflow-hidden">
      <Motion.div
        aria-hidden="true"
        animate={{ y: [0, -14, 0], x: [0, 10, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-10 -left-20 w-64 h-64 rounded-full bg-lime-300/25 blur-3xl"
      />
      <Motion.div
        aria-hidden="true"
        animate={{ y: [0, 14, 0], x: [0, -10, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-10 -right-20 w-72 h-72 rounded-full bg-yellow-300/25 blur-3xl"
      />

      <Motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative z-10 w-full max-w-4xl bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-green-100 overflow-hidden grid grid-cols-1 md:grid-cols-12"
      >
        {/* Left Visual Panel */}
        <div className="md:col-span-5 bg-gradient-to-br from-green-900 via-green-800 to-lime-700 p-8 flex flex-col items-center justify-center text-center text-white space-y-5">
          <Motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="w-48 h-48 sm:w-56 sm:h-56 rounded-3xl overflow-hidden border-4 border-yellow-400/80 shadow-xl bg-white"
          >
            <img
              src={NotfoundImg}
              alt="Page not found"
              className="w-full h-full object-cover"
            />
          </Motion.div>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 border border-white/20 text-yellow-300 text-xs font-bold tracking-wider">
            <FaLeaf /> Error 404
          </span>
        </div>

        {/* Right Helpful Recovery Panel */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center space-y-6 text-center md:text-left">
          <div className="space-y-3">
            <div className="text-5xl sm:text-6xl font-extrabold bg-gradient-to-r from-green-800 via-lime-600 to-yellow-600 bg-clip-text text-transparent">
              404
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-green-900">
              Looks like this field hasn’t been planted yet
            </h1>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              The page you’re looking for may have moved or doesn’t exist. Head back to the main marketplace or explore our fresh farm listings.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <Motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white font-bold text-sm shadow-lg transition"
              >
                <FaHome /> Go Home
              </Link>
            </Motion.div>

            <Motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/store"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-green-950 font-extrabold text-sm shadow-md transition"
              >
                <FaStore /> AgriStore
              </Link>
            </Motion.div>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-lime-50 hover:bg-lime-100 border border-green-200 text-green-900 font-bold text-sm transition cursor-pointer"
            >
              <FaArrowLeft className="text-xs" /> Go Back
            </button>
          </div>
        </div>
      </Motion.div>
    </div>
  );
};

export default NotFound;
