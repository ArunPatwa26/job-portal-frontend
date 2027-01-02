import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiFilter,
  FiUser,
  FiMail,
  FiPhone,
  FiBriefcase,
  FiMapPin,
  FiX,
  FiChevronDown,
  FiChevronUp,
  FiFileText,
} from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../../config/config";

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

export default function AllEmployee() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    skills: "",
    experience: "",
    jobType: "",
    location: "",
  });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axios.get(
          `${config.API_BASE_URL}api/users/?role=user`
        );
        const list = extractArray(res.data, "users").filter(
          (u) => u.role === "user"
        );
        setUsers(list);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load candidates"
        );
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return users.filter((u) => {
      const matchesSearch =
        !q ||
        (u.fullName || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.profile?.skills || []).some((s) =>
          s.toLowerCase().includes(q)
        );
      const matchesSkills =
        !filters.skills ||
        (u.profile?.skills || []).some((s) =>
          s.toLowerCase().includes(filters.skills.toLowerCase())
        );
      const matchesExp =
        !filters.experience ||
        (u.profile?.experience || "")
          .toLowerCase()
          .includes(filters.experience.toLowerCase());
      const matchesJobType =
        !filters.jobType ||
        (u.profile?.jobType || "")
          .toLowerCase()
          .includes(filters.jobType.toLowerCase());
      const matchesLocation =
        !filters.location ||
        (u.profile?.location || "")
          .toLowerCase()
          .includes(filters.location.toLowerCase());

      return (
        matchesSearch &&
        matchesSkills &&
        matchesExp &&
        matchesJobType &&
        matchesLocation
      );
    });
  }, [users, searchTerm, filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({ skills: "", experience: "", jobType: "", location: "" });
    setSearchTerm("");
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6">
      <ToastContainer position="top-right" autoClose={3000} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Talent pool
          </p>
          <h1 className="mt-1 text-2xl sm:text-[28px] font-semibold tracking-tight text-slate-900">
            Browse candidates
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Search by skills, experience, location, or job type.
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 mb-5">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, skills, or email…"
                className="w-full h-10 pl-10 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-sm placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition"
              />
            </div>

            <button
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="md:hidden h-10 px-4 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium inline-flex items-center gap-2"
            >
              <FiFilter className="h-4 w-4" />
              Filters
              {mobileFiltersOpen ? (
                <FiChevronUp className="h-4 w-4" />
              ) : (
                <FiChevronDown className="h-4 w-4" />
              )}
            </button>

            <button
              onClick={resetFilters}
              className="h-10 px-4 rounded-xl bg-slate-100 text-slate-700 text-sm font-medium hover:bg-slate-200"
            >
              Reset
            </button>
          </div>

          {/* Desktop filters */}
          <div className="hidden md:grid grid-cols-4 gap-3 mt-4">
            <FilterInput
              label="Skills"
              name="skills"
              value={filters.skills}
              onChange={handleFilterChange}
              placeholder="e.g. React"
            />
            <FilterInput
              label="Experience"
              name="experience"
              value={filters.experience}
              onChange={handleFilterChange}
              placeholder="e.g. 2 years"
            />
            <FilterSelect
              label="Job type"
              name="jobType"
              value={filters.jobType}
              onChange={handleFilterChange}
              options={["Full-time", "Part-time", "Contract", "Internship", "Remote"]}
            />
            <FilterInput
              label="Location"
              name="location"
              value={filters.location}
              onChange={handleFilterChange}
              placeholder="e.g. Mumbai"
            />
          </div>

          <AnimatePresence initial={false}>
            {mobileFiltersOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="md:hidden overflow-hidden mt-4 space-y-3"
              >
                <FilterInput
                  label="Skills"
                  name="skills"
                  value={filters.skills}
                  onChange={handleFilterChange}
                  placeholder="e.g. React"
                />
                <FilterInput
                  label="Experience"
                  name="experience"
                  value={filters.experience}
                  onChange={handleFilterChange}
                  placeholder="e.g. 2 years"
                />
                <FilterSelect
                  label="Job type"
                  name="jobType"
                  value={filters.jobType}
                  onChange={handleFilterChange}
                  options={[
                    "Full-time",
                    "Part-time",
                    "Contract",
                    "Internship",
                    "Remote",
                  ]}
                />
                <FilterInput
                  label="Location"
                  name="location"
                  value={filters.location}
                  onChange={handleFilterChange}
                  placeholder="e.g. Mumbai"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-slate-500">
            Showing <span className="font-semibold text-slate-900">{filteredUsers.length}</span>{" "}
            {filteredUsers.length === 1 ? "candidate" : "candidates"}
          </p>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <CandidateSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <h3 className="text-sm font-semibold text-slate-900">
              Couldn't load candidates
            </h3>
            <p className="text-xs text-slate-500 mt-1">{error}</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <FiUser className="mx-auto h-10 w-10 text-slate-300 mb-2" />
            <h3 className="text-sm font-semibold text-slate-900">
              No candidates found
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Try adjusting your search or filters.
            </p>
            <button
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredUsers.map((user) => (
              <CandidateCard
                key={user._id}
                user={user}
                onView={() => setSelectedUser(user)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Details modal */}
      <AnimatePresence>
        {selectedUser && (
          <UserDetailsModal
            user={selectedUser}
            onClose={() => setSelectedUser(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Candidate card ──────────────────────────────────────── */
function CandidateCard({ user, onView }) {
  const resumeUrl = getResumeUrl(user.profile?.resumeLink);
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 hover:border-slate-300 hover:shadow-sm transition">
      <div className="flex items-start gap-4">
        <div className="h-14 w-14 rounded-full bg-blue-50 flex items-center justify-center overflow-hidden flex-shrink-0">
          {user.profilePicture ? (
            <img
              src={user.profilePicture}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <FiUser className="h-6 w-6 text-blue-600" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <button
                onClick={onView}
                className="text-sm font-semibold text-slate-900 hover:text-blue-600 truncate text-left"
              >
                {user.fullName || "Unnamed candidate"}
              </button>
              {user.headline && (
                <p className="text-xs text-slate-500 truncate">
                  {user.headline}
                </p>
              )}
            </div>
            {user.profile?.jobType && (
              <span className="flex-shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                {user.profile.jobType}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-slate-600 mt-3">
            <div className="flex items-center gap-1.5 truncate">
              <FiMail className="h-3 w-3 text-slate-400 flex-shrink-0" />
              <span className="truncate">{user.email || "—"}</span>
            </div>
            {user.profile?.phoneno && (
              <div className="flex items-center gap-1.5 truncate">
                <FiPhone className="h-3 w-3 text-slate-400 flex-shrink-0" />
                <span className="truncate">{user.profile.phoneno}</span>
              </div>
            )}
            {user.profile?.location && (
              <div className="flex items-center gap-1.5 truncate">
                <FiMapPin className="h-3 w-3 text-slate-400 flex-shrink-0" />
                <span className="truncate">{user.profile.location}</span>
              </div>
            )}
            {user.profile?.experience && (
              <div className="flex items-center gap-1.5 truncate">
                <FiBriefcase className="h-3 w-3 text-slate-400 flex-shrink-0" />
                <span className="truncate">{user.profile.experience}</span>
              </div>
            )}
          </div>

          {user.profile?.skills?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {user.profile.skills.slice(0, 5).map((s, i) => (
                <span
                  key={i}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/60"
                >
                  {s}
                </span>
              ))}
              {user.profile.skills.length > 5 && (
                <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-50 text-slate-500">
                  +{user.profile.skills.length - 5}
                </span>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-2 mt-4">
            <button
              onClick={onView}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
            >
              View profile
            </button>
            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-xs font-medium hover:bg-slate-50"
              >
                <FiFileText className="h-3.5 w-3.5" /> Resume
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── User details modal ─────────────────────────────────── */
function UserDetailsModal({ user, onClose }) {
  const resumeUrl = getResumeUrl(user.profile?.resumeLink);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {user.fullName || "Candidate"}
            </h2>
            {user.headline && (
              <p className="text-xs text-slate-500">{user.headline}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 rounded-2xl bg-blue-50 flex items-center justify-center overflow-hidden">
              {user.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <FiUser className="h-8 w-8 text-blue-600" />
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
              <InfoRow icon={<FiMail />} label="Email" value={user.email} />
              <InfoRow
                icon={<FiPhone />}
                label="Phone"
                value={user.profile?.phoneno}
              />
              <InfoRow
                icon={<FiMapPin />}
                label="Location"
                value={user.profile?.location}
              />
              <InfoRow
                icon={<FiBriefcase />}
                label="Job type"
                value={user.profile?.jobType}
              />
            </div>
          </div>

          {user.profile?.skills?.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-2">
                Skills
              </p>
              <div className="flex flex-wrap gap-1.5">
                {user.profile.skills.map((s, i) => (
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

          {user.profile?.bio && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-2">
                About
              </p>
              <p className="text-sm text-slate-700 whitespace-pre-line">
                {user.profile.bio}
              </p>
            </div>
          )}

          {resumeUrl && (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              <FiFileText className="h-4 w-4" /> View resume
            </a>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Helpers ─────────────────────────────────────────────── */
function FilterInput({ label, name, value, onChange, placeholder }) {
  return (
    <div>
      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
        {label}
      </label>
      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition"
      />
    </div>
  );
}

function FilterSelect({ label, name, value, onChange, options }) {
  return (
    <div>
      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
        {label}
      </label>
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition"
      >
        <option value="">Any</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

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
        <p className="text-sm text-slate-900 truncate">{value || "—"}</p>
      </div>
    </div>
  );
}

function CandidateSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 animate-pulse">
      <div className="flex items-start gap-4">
        <div className="h-14 w-14 rounded-full bg-slate-200" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-1/2 rounded bg-slate-200" />
          <div className="h-3 w-1/3 rounded bg-slate-100" />
          <div className="space-y-1.5 pt-2">
            <div className="h-3 w-full rounded bg-slate-100" />
            <div className="h-3 w-2/3 rounded bg-slate-100" />
          </div>
        </div>
      </div>
    </div>
  );
}