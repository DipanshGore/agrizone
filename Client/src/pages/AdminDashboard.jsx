import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import {
  FaChartPie,
  FaCheck,
  FaCheckCircle,
  FaClock,
  FaEnvelope,
  FaEnvelopeOpenText,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaReply,
  FaSearch,
  FaSeedling,
  FaShieldAlt,
  FaSignOutAlt,
  FaStore,
  FaSyncAlt,
  FaTimes,
  FaTrash,
  FaUsers,
} from "react-icons/fa";
import api, { BASE_URL, getErrorMessage } from "../utils/api";
import { clearAuth, getUser } from "../utils/auth";

const tabs = [
  { key: "users", label: "Users & Approvals", icon: FaUsers },
  { key: "crops", label: "Crop Moderation", icon: FaSeedling },
  { key: "messages", label: "Contact Inbox", icon: FaEnvelopeOpenText },
  { key: "overview", label: "Platform Overview", icon: FaChartPie },
];

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "U";

const formatDate = (iso) => {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [crops, setCrops] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [activeTab, setActiveTab] = useState("users");
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [cropSearch, setCropSearch] = useState("");

  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState(null);
  const [confirmDeleteCropId, setConfirmDeleteCropId] = useState(null);
  const [confirmDeleteMsgId, setConfirmDeleteMsgId] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const adminUser = getUser();
  const navigate = useNavigate();

  const fetchDashboardData = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) setRefreshing(true);
      else setLoading(true);

      try {
        const [usersRes, cropsRes, msgsRes] = await Promise.all([
          api.get("/admin/users"),
          api.get("/crops").catch(() => ({ data: [] })),
          api.get("/admin/messages").catch(() => ({ data: [] })),
        ]);
        setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
        setCrops(Array.isArray(cropsRes.data) ? cropsRes.data : []);
        setMessages(Array.isArray(msgsRes.data) ? msgsRes.data : []);
      } catch (err) {
        if (err?.response?.status === 401 || err?.response?.status === 403) {
          clearAuth();
          navigate("/login");
        } else {
          setFeedback({
            type: "error",
            text: getErrorMessage(err, "Failed to load admin data"),
          });
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleLogout = () => {
    clearAuth();
    navigate("/login");
  };

  const approveUser = async (id) => {
    setBusyId(id);
    setFeedback({ type: "", text: "" });
    try {
      const res = await api.patch(`/admin/users/${id}/approve`);
      setUsers((prev) => prev.map((u) => (u._id === id ? res.data : u)));
      setFeedback({ type: "success", text: `Approved ${res.data.name}.` });
    } catch (err) {
      setFeedback({ type: "error", text: getErrorMessage(err, "Approval failed") });
    } finally {
      setBusyId(null);
    }
  };

  const approveAllPending = async () => {
    const pendingList = users.filter((u) => u.role !== "admin" && !u.approved);
    if (pendingList.length === 0) return;

    setBusyId("bulk-approve");
    setFeedback({ type: "", text: "" });
    try {
      const results = await Promise.all(
        pendingList.map((u) => api.patch(`/admin/users/${u._id}/approve`))
      );
      const updatedMap = new Map(results.map((r) => [r.data._id, r.data]));
      setUsers((prev) => prev.map((u) => updatedMap.get(u._id) || u));
      setFeedback({
        type: "success",
        text: `Approved ${results.length} pending ${results.length === 1 ? "account" : "accounts"}.`,
      });
    } catch (err) {
      setFeedback({ type: "error", text: getErrorMessage(err, "Bulk approval failed") });
    } finally {
      setBusyId(null);
    }
  };

  const deleteUser = async (id) => {
    setBusyId(id);
    setFeedback({ type: "", text: "" });
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      setConfirmDeleteUserId(null);
      setFeedback({ type: "success", text: "User account removed." });
    } catch (err) {
      setFeedback({ type: "error", text: getErrorMessage(err, "Failed to delete user") });
    } finally {
      setBusyId(null);
    }
  };

  const deleteCrop = async (id) => {
    setBusyId(id);
    setFeedback({ type: "", text: "" });
    try {
      await api.delete(`/crops/${id}`);
      setCrops((prev) => prev.filter((c) => c._id !== id));
      setConfirmDeleteCropId(null);
      setFeedback({ type: "success", text: "Crop listing removed by moderation." });
    } catch (err) {
      setFeedback({ type: "error", text: getErrorMessage(err, "Failed to delete crop") });
    } finally {
      setBusyId(null);
    }
  };

  const deleteMessage = async (id) => {
    setBusyId(id);
    setFeedback({ type: "", text: "" });
    try {
      await api.delete(`/admin/messages/${id}`);
      setMessages((prev) => prev.filter((m) => m._id !== id));
      setConfirmDeleteMsgId(null);
      setFeedback({ type: "success", text: "Contact message archived." });
    } catch (err) {
      setFeedback({ type: "error", text: getErrorMessage(err, "Failed to delete message") });
    } finally {
      setBusyId(null);
    }
  };

  const stats = useMemo(() => {
    const farmers = users.filter((u) => u.role === "farmer");
    const customers = users.filter((u) => u.role === "customer");
    const admins = users.filter((u) => u.role === "admin");
    const pending = users.filter((u) => u.role !== "admin" && !u.approved);
    const nonAdminTotal = farmers.length + customers.length;
    const approvedNonAdmin = nonAdminTotal - pending.length;
    const approvalRate =
      nonAdminTotal > 0 ? Math.round((approvedNonAdmin / nonAdminTotal) * 100) : 100;

    return {
      farmers,
      customers,
      admins,
      pending,
      approvalRate,
      totalCropStock: crops.reduce((sum, c) => sum + (Number(c.quantity) || 0), 0),
    };
  }, [users, crops]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      const isPending = u.role !== "admin" && !u.approved;
      if (statusFilter === "pending" && !isPending) return false;
      if (statusFilter === "approved" && isPending) return false;

      if (!q) return true;
      return [
        u.name,
        u.email,
        u.role,
        u.farmerDetails?.location,
        u.customerDetails?.address,
      ]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q));
    });
  }, [users, userSearch, roleFilter, statusFilter]);

  const filteredCrops = useMemo(() => {
    const q = cropSearch.trim().toLowerCase();
    if (!q) return crops;
    return crops.filter((c) =>
      [c.name, c.category, c.farmer?.name, c.farmer?.farmerDetails?.location]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q))
    );
  }, [crops, cropSearch]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-tr from-lime-100 via-yellow-50 to-white p-6">
        <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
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

  return (
    <div className="min-h-screen bg-gradient-to-tr from-lime-100 via-yellow-50 to-white py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Admin Control Tower Banner */}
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
            <div className="space-y-2">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/20 text-yellow-300 text-xs font-bold tracking-wide">
                <FaShieldAlt /> Platform Governance Console
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                Admin <span className="text-yellow-300">Control Tower</span>
              </h1>
              <p className="text-green-100 text-xs sm:text-sm">
                Signed in as {adminUser?.name || "Administrator"} • Manage user approvals, moderate AgriStore crops, and respond to inquiries.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {stats.pending.length > 0 && (
                <Motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  disabled={busyId === "bulk-approve"}
                  onClick={approveAllPending}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-green-950 font-extrabold text-sm shadow-lg transition cursor-pointer disabled:opacity-60"
                >
                  <FaCheckCircle />
                  {busyId === "bulk-approve"
                    ? "Approving..."
                    : `Approve All Pending (${stats.pending.length})`}
                </Motion.button>
              )}

              <Motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => fetchDashboardData({ silent: true })}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-semibold text-sm transition cursor-pointer"
              >
                <FaSyncAlt className={refreshing ? "animate-spin" : ""} /> Refresh
              </Motion.button>

              <Link
                to="/store"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-semibold text-sm transition"
              >
                <FaStore /> AgriStore
              </Link>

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

          {/* Governance Health Bar */}
          <div className="relative z-10 mt-6 pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
              <span className="font-bold text-yellow-300">
                Verification Coverage: {stats.approvalRate}%
              </span>
              <span className="text-green-200 text-xs">
                {stats.pending.length === 0
                  ? "All farmer and customer accounts are reviewed."
                  : `${stats.pending.length} account(s) awaiting approval.`}
              </span>
            </div>
            <div className="w-full sm:w-64 h-2.5 rounded-full bg-white/15 overflow-hidden">
              <Motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.approvalRate}%` }}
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

        {/* Platform KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Pending Approvals",
              value: stats.pending.length,
              sub:
                stats.pending.length > 0
                  ? "Accounts waiting for review"
                  : "Queue is clear",
              icon: FaClock,
              highlight: stats.pending.length > 0,
              action: () => {
                setActiveTab("users");
                setStatusFilter("pending");
              },
            },
            {
              label: "Registered Farmers",
              value: stats.farmers.length,
              sub: `${stats.farmers.filter((f) => f.approved).length} verified growers`,
              icon: FaSeedling,
              action: () => {
                setActiveTab("users");
                setRoleFilter("farmer");
                setStatusFilter("all");
              },
            },
            {
              label: "Registered Customers",
              value: stats.customers.length,
              sub: `${stats.customers.filter((c) => c.approved).length} verified buyers`,
              icon: FaUsers,
              action: () => {
                setActiveTab("users");
                setRoleFilter("customer");
                setStatusFilter("all");
              },
            },
            {
              label: "Crops & Inbox",
              value: `${crops.length} / ${messages.length}`,
              sub: `${stats.totalCropStock.toLocaleString("en-IN")} kg live • ${messages.length} msgs`,
              icon: FaEnvelopeOpenText,
              action: () => setActiveTab(messages.length > 0 ? "messages" : "crops"),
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
                className={`text-left bg-white/95 rounded-2xl p-5 shadow-md hover:shadow-xl border transition flex items-center gap-4 cursor-pointer ${card.highlight
                  ? "border-amber-300 ring-2 ring-amber-200/70"
                  : "border-green-100 hover:border-yellow-400"
                  }`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg shrink-0 border ${card.highlight
                    ? "bg-amber-100 border-amber-300 text-amber-700"
                    : "bg-gradient-to-br from-lime-100 to-yellow-100 border-green-200 text-green-800"
                    }`}
                >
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
            const badgeCount =
              tab.key === "users"
                ? stats.pending.length
                : tab.key === "messages"
                  ? messages.length
                  : 0;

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
                    layoutId="admin-tab-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-green-700 to-green-600 shadow -z-10"
                  />
                )}
                <Icon className={active ? "text-yellow-300" : "text-green-600"} />
                <span>{tab.label}</span>
                {badgeCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${active ? "bg-yellow-400 text-green-950" : "bg-amber-100 text-amber-800"
                      }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === "users" && (
            <Motion.section
              key="users"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-5"
            >
              {/* Search & Filters */}
              <div className="bg-white/95 rounded-2xl p-4 shadow-md border border-green-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                  <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-600 text-sm" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search by name, email, location..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-green-200 bg-lime-50/60 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { key: "all", label: "All Roles" },
                    { key: "farmer", label: "Farmers" },
                    { key: "customer", label: "Customers" },
                    { key: "admin", label: "Admins" },
                  ].map((r) => (
                    <button
                      key={r.key}
                      type="button"
                      onClick={() => setRoleFilter(r.key)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${roleFilter === r.key
                        ? "bg-green-700 text-white border-green-700"
                        : "bg-lime-50/60 text-green-900 border-green-200 hover:border-yellow-400"
                        }`}
                    >
                      {r.label}
                    </button>
                  ))}

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    aria-label="Filter by approval status"
                    className="px-3 py-1.5 rounded-xl text-xs font-bold border border-green-200 bg-white text-green-900 focus:outline-none cursor-pointer"
                  >
                    <option value="all">Status: All</option>
                    <option value="pending">Pending Only</option>
                    <option value="approved">Approved Only</option>
                  </select>
                </div>
              </div>

              {filteredUsers.length === 0 ? (
                <div className="bg-white/95 rounded-3xl p-12 text-center shadow-lg border border-green-100 space-y-2">
                  <div className="text-4xl">👥</div>
                  <h3 className="text-lg font-bold text-green-900">No Matching Accounts</h3>
                  <p className="text-sm text-gray-500">
                    Try adjusting your role, status, or search filter.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredUsers.map((u) => {
                    const isPending = u.role !== "admin" && !u.approved;
                    const locationOrAddr =
                      u.role === "farmer"
                        ? u.farmerDetails?.location
                        : u.customerDetails?.address;
                    const contact =
                      u.role === "farmer"
                        ? u.farmerDetails?.contact
                        : u.customerDetails?.contact;

                    return (
                      <Motion.div
                        key={u._id}
                        layout
                        whileHover={{ y: -2 }}
                        className={`bg-white/95 rounded-2xl p-5 shadow-md border transition flex flex-col justify-between gap-4 ${isPending ? "border-amber-300 bg-amber-50/20" : "border-green-100"
                          }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3.5 min-w-0">
                            {u.profileImage ? (
                              <img
                                src={`${BASE_URL}${u.profileImage}`}
                                alt={u.name}
                                className="w-12 h-12 rounded-2xl object-cover border border-green-200 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-lime-200 to-yellow-100 text-green-900 font-extrabold text-sm flex items-center justify-center shrink-0">
                                {getInitials(u.name)}
                              </div>
                            )}

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-extrabold text-green-900 truncate">
                                  {u.name}
                                </h3>
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold uppercase bg-green-100 text-green-800">
                                  {u.role}
                                </span>
                              </div>
                              <p className="text-xs text-gray-600 flex items-center gap-1.5 mt-0.5 truncate">
                                <FaEnvelope className="text-green-600 shrink-0" /> {u.email}
                              </p>
                              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5 text-xs text-gray-500">
                                {contact && (
                                  <span className="inline-flex items-center gap-1">
                                    <FaPhoneAlt className="text-green-600" /> {contact}
                                  </span>
                                )}
                                {locationOrAddr && (
                                  <span className="inline-flex items-center gap-1">
                                    <FaMapMarkerAlt className="text-yellow-600" /> {locationOrAddr}
                                  </span>
                                )}
                                {u.createdAt && <span>Joined {formatDate(u.createdAt)}</span>}
                              </div>
                            </div>
                          </div>

                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0 ${u.role === "admin"
                              ? "bg-green-900 text-yellow-300"
                              : u.approved
                                ? "bg-lime-100 text-green-800"
                                : "bg-amber-200 text-amber-950"
                              }`}
                          >
                            {u.role === "admin"
                              ? "🛡️ Admin"
                              : u.approved
                                ? "✅ Approved"
                                : "⏳ Pending"}
                          </span>
                        </div>

                        {u.role !== "admin" && (
                          <div className="pt-3 border-t border-green-100 flex flex-wrap items-center justify-end gap-2">
                            {isPending && (
                              <button
                                type="button"
                                disabled={busyId === u._id}
                                onClick={() => approveUser(u._id)}
                                className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow cursor-pointer disabled:opacity-60"
                              >
                                <FaCheck /> {busyId === u._id ? "Approving..." : "Approve"}
                              </button>
                            )}

                            {confirmDeleteUserId === u._id ? (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={busyId === u._id}
                                  onClick={() => deleteUser(u._id)}
                                  className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                                >
                                  Confirm Remove
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteUserId(null)}
                                  className="px-3 py-1.5 rounded-xl bg-gray-200 text-gray-800 text-xs font-bold cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteUserId(u._id)}
                                className="px-3.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <FaTrash /> {isPending ? "Decline" : "Remove"}
                              </button>
                            )}
                          </div>
                        )}
                      </Motion.div>
                    );
                  })}
                </div>
              )}
            </Motion.section>
          )}

          {activeTab === "crops" && (
            <Motion.section
              key="crops"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-5"
            >
              <div className="bg-white/95 rounded-2xl p-4 shadow-md border border-green-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-600 text-sm" />
                  <input
                    type="text"
                    value={cropSearch}
                    onChange={(e) => setCropSearch(e.target.value)}
                    placeholder="Filter listings by crop, category, or farmer..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-green-200 bg-lime-50/60 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                </div>
                <span className="text-xs font-bold text-green-800">
                  Showing {filteredCrops.length} of {crops.length} marketplace listings
                </span>
              </div>

              {filteredCrops.length === 0 ? (
                <div className="bg-white/95 rounded-3xl p-12 text-center shadow-lg border border-green-100 space-y-2">
                  <div className="text-4xl">🌾</div>
                  <h3 className="text-lg font-bold text-green-900">No Crops Found</h3>
                  <p className="text-sm text-gray-500">
                    Marketplace crop listings will appear here for moderation.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredCrops.map((crop) => (
                    <div
                      key={crop._id}
                      className="bg-white/95 rounded-2xl border border-green-100 shadow-md overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-40 bg-lime-100">
                          {crop.cropImage ? (
                            <img
                              src={`${BASE_URL}${crop.cropImage}`}
                              alt={crop.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-5xl">
                              🌾
                            </div>
                          )}
                          <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-lg bg-green-950/80 text-yellow-300 text-xs font-extrabold">
                            ₹{crop.price}/kg • {crop.quantity} kg
                          </span>
                          {crop.category && (
                            <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-white/90 text-green-900 text-xs font-bold">
                              {crop.category}
                            </span>
                          )}
                        </div>

                        <div className="p-4 space-y-1.5">
                          <h3 className="font-extrabold text-green-900">{crop.name}</h3>
                          <p className="text-xs text-gray-600 line-clamp-2">
                            {crop.description || "No description provided."}
                          </p>
                          <p className="text-xs text-green-800 font-medium pt-1">
                            👨‍🌾 {crop.farmer?.name || "Unknown farmer"}
                            {crop.farmer?.farmerDetails?.location
                              ? ` • ${crop.farmer.farmerDetails.location}`
                              : ""}
                          </p>
                        </div>
                      </div>

                      <div className="px-4 pb-4">
                        {confirmDeleteCropId === crop._id ? (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              disabled={busyId === crop._id}
                              onClick={() => deleteCrop(crop._id)}
                              className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                            >
                              Confirm Remove
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteCropId(null)}
                              className="px-3 py-2 rounded-xl bg-gray-200 text-gray-800 text-xs font-bold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteCropId(crop._id)}
                            className="w-full py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <FaTrash /> Remove Listing
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Motion.section>
          )}

          {activeTab === "messages" && (
            <Motion.section
              key="messages"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="bg-white/95 rounded-3xl p-6 sm:p-8 shadow-xl border border-green-100 space-y-5"
            >
              <div>
                <h2 className="text-2xl font-extrabold text-green-900">
                  📬 Contact Us Inquiries
                </h2>
                <p className="text-sm text-gray-600">
                  Messages submitted from the public Contact Us page appear here.
                </p>
              </div>

              {messages.length === 0 ? (
                <div className="text-center py-14 space-y-2 text-gray-500">
                  <div className="text-4xl">📭</div>
                  <p className="font-semibold text-green-900">Inbox is empty</p>
                  <p className="text-xs">New messages from Contact Us will show up here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((m) => (
                    <div
                      key={m._id}
                      className="rounded-2xl border border-green-100 bg-lime-50/40 p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-extrabold text-green-900">{m.name}</span>
                          <span className="text-xs text-green-700 font-medium">{m.email}</span>
                          {m.phone && (
                            <span className="text-xs text-gray-500">• {m.phone}</span>
                          )}
                          {m.createdAt && (
                            <span className="text-xs text-gray-400">
                              • {formatDate(m.createdAt)}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                          {m.message}
                        </p>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                        <a
                          href={`mailto:${m.email}?subject=${encodeURIComponent(
                            "Re: AgriZONE Inquiry"
                          )}`}
                          className="px-3.5 py-1.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          <FaReply /> Reply
                        </a>

                        {confirmDeleteMsgId === m._id ? (
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => deleteMessage(m._id)}
                              className="px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteMsgId(null)}
                              className="px-2.5 py-1.5 rounded-xl bg-gray-200 text-gray-800 text-xs font-bold cursor-pointer"
                            >
                              Keep
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteMsgId(m._id)}
                            className="px-3.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <FaTrash /> Resolve
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Motion.section>
          )}

          {activeTab === "overview" && (
            <Motion.section
              key="overview"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              <div className="lg:col-span-7 bg-white/95 rounded-3xl p-6 sm:p-8 shadow-xl border border-green-100 space-y-5">
                <h2 className="text-2xl font-extrabold text-green-900">
                  📊 Community Distribution
                </h2>

                {[
                  {
                    label: "Farmers",
                    count: stats.farmers.length,
                    color: "from-green-700 to-lime-500",
                  },
                  {
                    label: "Customers",
                    count: stats.customers.length,
                    color: "from-yellow-500 to-amber-400",
                  },
                  {
                    label: "Administrators",
                    count: stats.admins.length,
                    color: "from-emerald-800 to-green-600",
                  },
                ].map((row) => {
                  const pct =
                    users.length > 0 ? Math.round((row.count / users.length) * 100) : 0;
                  return (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex justify-between text-sm font-bold text-green-900">
                        <span>{row.label}</span>
                        <span>
                          {row.count} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-lime-100 overflow-hidden">
                        <Motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.max(pct, row.count > 0 ? 6 : 0)}%` }}
                          transition={{ duration: 0.6, ease: "easeOut" }}
                          className={`h-full rounded-full bg-gradient-to-r ${row.color}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="lg:col-span-5 bg-gradient-to-br from-green-900 via-green-800 to-lime-700 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
                <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-yellow-300 text-xs font-bold uppercase tracking-wider">
                  Platform Snapshot
                </span>
                <h3 className="text-2xl font-extrabold">Marketplace Health</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between p-3 rounded-2xl bg-white/10 border border-white/15">
                    <span className="text-green-100">Total Users</span>
                    <span className="font-extrabold">{users.length}</span>
                  </div>
                  <div className="flex justify-between p-3 rounded-2xl bg-white/10 border border-white/15">
                    <span className="text-green-100">Total Crop Listings</span>
                    <span className="font-extrabold">{crops.length}</span>
                  </div>
                  <div className="flex justify-between p-3 rounded-2xl bg-white/10 border border-white/15">
                    <span className="text-green-100">Total Available Produce</span>
                    <span className="font-extrabold text-yellow-300">
                      {stats.totalCropStock.toLocaleString("en-IN")} kg
                    </span>
                  </div>
                  <div className="flex justify-between p-3 rounded-2xl bg-white/10 border border-white/15">
                    <span className="text-green-100">Open Contact Inquiries</span>
                    <span className="font-extrabold">{messages.length}</span>
                  </div>
                </div>
              </div>
            </Motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
