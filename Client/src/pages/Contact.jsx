import { useState } from "react";
import { motion as Motion } from "framer-motion";
import api, { getErrorMessage } from "../utils/api";
import {
  FaCommentDots,
  FaEnvelope,
  FaFacebook,
  FaInstagram,
  FaLeaf,
  FaMapMarkerAlt,
  FaPaperPlane,
  FaPhoneAlt,
  FaTwitter,
  FaUser,
  FaWhatsapp,
} from "react-icons/fa";

const contactInfo = [
  {
    icon: FaPhoneAlt,
    label: "Phone",
    value: "+91 98765 43210",
    link: "tel:+919876543210",
  },
  {
    icon: FaEnvelope,
    label: "Email",
    value: "dgore7078@gmail.com",
    link: "mailto:dgore7078@gmail.com",
  },
  {
    icon: FaMapMarkerAlt,
    label: "Location",
    value: "Pune, Maharashtra, India",
    link: "https://goo.gl/maps/agrizone",
  },
];

const socialLinks = [
  { icon: FaFacebook, label: "Facebook", link: "https://facebook.com", hover: "hover:bg-blue-600" },
  { icon: FaInstagram, label: "Instagram", link: "https://instagram.com", hover: "hover:bg-pink-600" },
  { icon: FaTwitter, label: "Twitter", link: "https://twitter.com", hover: "hover:bg-sky-500" },
  { icon: FaWhatsapp, label: "WhatsApp", link: "https://wa.me/919876543210", hover: "hover:bg-green-500" },
];

const inputClass =
  "w-full pl-10 pr-4 py-2.5 border border-green-200 bg-lime-50/60 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-green-500 transition";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [status, setStatus] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", text: "" });
    setSubmitting(true);
    try {
      const res = await api.post("/contact", form);
      setStatus({ type: "success", text: res.data?.message || "Message sent!" });
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch (err) {
      setStatus({ type: "error", text: getErrorMessage(err, "Failed to send message") });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-lime-100 via-yellow-50 to-white flex items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <Motion.div
        className="w-full max-w-5xl bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-green-100 overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        {/* Left Contact Info & Brand Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-green-900 via-green-800 to-lime-700 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-yellow-400/15 blur-xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-12 w-48 h-48 rounded-full bg-lime-300/15 blur-xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-semibold tracking-wide text-yellow-300">
              <FaLeaf /> Get in Touch
            </div>

            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
                Connect with <span className="text-yellow-400">AgriZONE</span>
              </h1>
              <p className="mt-3 text-sm sm:text-base text-green-100 leading-relaxed">
                Have questions about crop listings, equipment, or partnerships? Reach out and our team will respond promptly.
              </p>
            </div>

            <ul className="space-y-3">
              {contactInfo.map((info) => {
                const Icon = info.icon;
                return (
                  <li key={info.label}>
                    <a
                      href={info.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 transition"
                    >
                      <span className="p-2.5 rounded-xl bg-yellow-400 text-green-950 text-base shrink-0">
                        <Icon />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs uppercase tracking-wider text-green-200">
                          {info.label}
                        </span>
                        <span className="block text-sm font-semibold text-white truncate">
                          {info.value}
                        </span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="relative z-10 mt-8 pt-6 border-t border-white/15 flex items-center justify-between gap-4">
            <span className="text-xs sm:text-sm text-green-100">Follow us</span>
            <div className="flex gap-2.5">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className={`p-2.5 rounded-xl bg-white/15 text-white transition hover:scale-105 ${social.hover}`}
                  >
                    <Icon className="text-base" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Contact Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-green-900">
              Send Us a <span className="text-yellow-600">Message</span>
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Fill out the form below and we’ll get back to you as soon as possible.
            </p>
          </div>

          {status.text && (
            <div
              className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
                status.type === "success"
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {status.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-green-900 mb-1">
                  Your Name
                </label>
                <div className="relative">
                  <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-600 text-sm" />
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="Full name"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-green-900 mb-1">
                  Mobile Number <span className="text-xs font-normal text-gray-400">(optional)</span>
                </label>
                <div className="relative">
                  <FaPhoneAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-600 text-sm" />
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    className={inputClass}
                  />
                </div>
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
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-green-900 mb-1">
                Message
              </label>
              <div className="relative">
                <FaCommentDots className="absolute left-3.5 top-3.5 text-green-600 text-sm" />
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  required
                  rows="4"
                  placeholder="Write your message here..."
                  className="w-full pl-10 pr-4 py-2.5 border border-green-200 bg-lime-50/60 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-green-500 transition resize-none"
                ></textarea>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 mt-2 bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <FaPaperPlane className="text-sm" />
              {submitting ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </Motion.div>
    </div>
  );
}
