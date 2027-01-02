import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FiMessageCircle,
  FiX,
  FiSearch,
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiFileText,
  FiClock,
  FiUsers,
  FiBriefcase,
} from "react-icons/fi";
import config from "../../config/config";
import Chat from "../../components/Chat";

const STATUS_META = {
  applied: { label: "Applied", pill: "bg-blue-50 text-blue-700 border-blue-200" },
  reviewed: { label: "Reviewed", pill: "bg-amber-50 text-amber-700 border-amber-200" },
  shortlisted: { label: "Shortlisted", pill: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  interviewed: { label: "Interviewed", pill: "bg-purple-50 text-purple-700 border-purple-200" },
  hired: { label: "Hired", pill: "bg-emerald-100 text-emerald-800 border-emerald-300" },
  selected: { label: "Selected", pill: "bg-emerald-100 text-emerald-800 border-emerald-300" },
  rejected: { label: "Rejected", pill: "bg-red-50 text-red-700 border-red-200" },
};
const getStatusMeta = (s) =>
  STATUS_META[s] || { label: s || "Unknown", pill: "bg-slate-100 text-slate-700 border-slate-200" };

const extractArray = (payload, key) => {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload[key])) return payload[key];
  return [];
};

const getResumeUrl = (resumeLink) => {
  if (!resumeLink) return "";
  if (/^https?:\/\//i.test(resumeLink)) return resumeLink;
  const filename = resumeLink.replace(/\\/g, "/").split("/").pop();
  return `${config.API_BASE_URL.replace(/\/+$/, "")}/resumes/${filename}`;
};

export default function AllApplicants() {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [userDetails, setUserDetails] = useState(null);
  const [userLoading, setUserLoading] = useState(false);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatUser, setChatUser] = useState(null);

  const recruiterId = localStorage.getItem("jobuserId");

  const fetchApplicants = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`${config.API_BASE_URL}api/jobapply/all`);
      const list = extractArray(res.data, "applications");
      const filtered = list.filter(
        (a) => a.job?.postedBy === recruiterId
      );
      setApplicants(filtered);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to fetch applicants"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (recruiterId) fetchApplicants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recruiterId]);

  const fetchUserDetails = async (userId) => {
    if (!userId) return;
    try {
      setUserLoading(true);
      const res = await axios.get(`${config.API_BASE_URL}api/users/${userId}`);
      setUserDetails(res.data);
    } catch {
      toast.error("Failed to load applicant details");
    } finally {
      setUserLoading(false);
    }
  };

  const handleStatusUpdate = async (applicantId, newStatus) => {
    try {
      await axios.put(
        `${config.API_BASE_URL}api/jobapply/status/${applicantId}`,
        { status: newStatus }
      );
      toast.success(`Status set to ${newStatus}`);
      fetchApplicants();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const filteredApplicants = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return applicants.filter((a) => {
      const matchesSearch =
        !q ||
        (a.user?.email || "").toLowerCase().includes(q) ||
        (a.user?.fullName || "").toLowerCase().includes(q) ||
        (a.job?.title || "").toLowerCase().includes(q) ||
        (a.job?.company || "").toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "all" ||
        (a.status || "").toLowerCase() === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [applicants, searchTerm, statusFilter]);

  const openChatWithApplicant = (uid) => {
    if (!uid) {
      toast.error("Applicant information not available");
      return;
    }
    if (uid === recruiterId) {
      toast.info("This is you");
      return;
    }
    setChatUser(uid);
    setChatOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-[3px] border-slate-200 border-t-blue-600 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 max-w-sm w-full text-center">
          <h2 className="text-base font-semibold text-slate-900 mb-1">
            Couldn't load applicants
          </h2>
          <p className="text-sm text-slate-500 mb-4">{error}</p>
          <button
            onClick={fetchApplicants}
            className="px-5 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-6">
      <ToastContainer position="top-right" autoClose={3000} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Recruiter
          </p>
          <h1 className="mt-1 text-2xl sm:text-[28px] font-semibold tracking-tight text-slate-900">
            Applicants
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review, message, and update every application for your jobs.
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 mb-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2 relative">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, email, job title, or company…"
                className="w-full h-10 pl-10 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-sm placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:border-blue-500 outline-none"
            >
              <option value="all">All statuses</option>
              {Object.keys(STATUS_META).map((s) => (
                <option key={s} value={s}>
                  {STATUS_META[s].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  {["Applicant", "Job", "Applied on", "Status", "Actions"].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredApplicants.length > 0 ? (
                  filteredApplicants.map((a) => {
                    const meta = getStatusMeta(a.status);
                    const resumeUrl = getResumeUrl(a.resumeLink);
                    return (
                      <tr key={a._id} className="hover:bg-slate-50/60">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center overflow-hidden flex-shrink-0">
                              {a.user?.profilePicture ? (
                                <img
                                  src={a.user.profilePicture}
                                  alt=""
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <FiUser className="h-4 w-4" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate">
                                {a.user?.fullName || "Unknown"}
                              </p>
                              <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                                <FiMail className="h-3 w-3" />
                                {a.user?.email || "—"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {a.job?.title || "—"}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {a.job?.company || ""}
                          </p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <FiClock className="h-3 w-3" />
                            {new Date(a.createdAt).toLocaleDateString(undefined, {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={a.status}
                            onChange={(e) =>
                              handleStatusUpdate(a._id, e.target.value)
                            }
                            className={`text-[11px] font-semibold rounded-full px-2.5 py-1 border focus:outline-none cursor-pointer ${meta.pill}`}
                          >
                            {Object.keys(STATUS_META).map((s) => (
                              <option key={s} value={s}>
                                {STATUS_META[s].label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              onClick={() => fetchUserDetails(a.user?._id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 text-xs font-medium hover:bg-slate-50"
                            >
                              View
                            </button>
                            <button
                              onClick={() =>
                                openChatWithApplicant(a.user?._id)
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
                            >
                              <FiMessageCircle className="h-3 w-3" /> Message
                            </button>
                            {resumeUrl && (
                              <a
                                href={resumeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-indigo-600 text-xs font-medium hover:bg-indigo-50"
                              >
                                <FiFileText className="h-3 w-3" /> Resume
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-16 text-center text-sm text-slate-500"
                    >
                      <FiUsers className="mx-auto h-10 w-10 text-slate-300 mb-2" />
                      No applicants match your filters
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* User details modal */}
      {userDetails && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setUserDetails(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Applicant details
              </h2>
              <button
                onClick={() => setUserDetails(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              {userLoading ? (
                <div className="flex justify-center py-8">
                  <div className="h-8 w-8 rounded-full border-[3px] border-slate-200 border-t-blue-600 animate-spin" />
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-4 mb-5">
                    <div className="h-16 w-16 rounded-2xl bg-blue-50 flex items-center justify-center overflow-hidden">
                      {userDetails.profilePicture ? (
                        <img
                          src={userDetails.profilePicture}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <FiUser className="h-7 w-7 text-blue-600" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">
                        {userDetails.fullName || "Unnamed"}
                      </h3>
                      {userDetails.headline && (
                        <p className="text-sm text-slate-500">
                          {userDetails.headline}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <InfoRow icon={<FiMail />} label="Email" value={userDetails.email} />
                    <InfoRow
                      icon={<FiPhone />}
                      label="Phone"
                      value={userDetails.profile?.phoneno}
                    />
                    <InfoRow
                      icon={<FiMapPin />}
                      label="Location"
                      value={userDetails.profile?.location}
                    />
                    <InfoRow
                      icon={<FiBriefcase />}
                      label="Job Type"
                      value={userDetails.profile?.jobType}
                    />
                  </div>

                  {userDetails.profile?.skills?.length > 0 && (
                    <div className="mt-5">
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-2">
                        Skills
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {userDetails.profile.skills.map((s, i) => (
                          <span
                            key={i}
                            className="text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/60"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {userDetails.profile?.bio && (
                    <div className="mt-5">
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-2">
                        About
                      </p>
                      <p className="text-sm text-slate-700 whitespace-pre-line">
                        {userDetails.profile.bio}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Chat popup */}
      {chatOpen && chatUser && (
        <div className="fixed bottom-4 right-4 z-[80]">
          <Chat
            mode="popup"
            initialUserId={chatUser}
            onClose={() => {
              setChatOpen(false);
              setChatUser(null);
            }}
          />
        </div>
      )}
    </div>
  );
}

/* ── Helpers ─────────────────────────────────────────────── */
function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
      <span className="text-slate-400 mt-0.5 [&>svg]:h-4 [&>svg]:w-4">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </p>
        <p className="text-sm text-slate-900 truncate">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}