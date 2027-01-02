import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiBriefcase,
  FiMapPin,
  FiDollarSign,
  FiClock,
  FiX,
  FiChevronDown,
  FiSliders,
  FiBookmark,
  FiArrowUpRight,
  FiLayers,
  FiTrendingUp,
  FiShare2,
  FiUser,
  FiMonitor,
  FiGrid,
  FiList,
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
} from "react-icons/fi";
import axios from "axios";
import debounce from "lodash.debounce";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../config/config";
import {
  getConversations,
  getOrCreateConversation,
  sendMessage,
  searchUsers as searchUsersApi,
} from "../services/chatApi";

/* ── Constants ───────────────────────────────────────────── */
const CATEGORIES = [
  "All",
  "Technology",
  "Design",
  "Marketing",
  "Finance",
  "Healthcare",
  "Engineering",
  "Other",
];
const JOB_TYPES = [
  "All",
  "Full-time",
  "Part-time",
  "Contract",
  "Freelance",
  "Internship",
];
const EXPERIENCE_LEVELS = [
  "All",
  "Entry Level",
  "Mid Level",
  "Senior",
  "Executive",
];
const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "salary", label: "Highest salary" },
  { value: "views", label: "Most viewed" },
];

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.03, duration: 0.3, ease: [0.22, 1, 0.36, 1] },
  }),
  exit: { opacity: 0, y: -6, transition: { duration: 0.15 } },
};

/* ── Helper: extract jobs array from either shape ────────── */
const extractJobs = (payload) => {
  if (Array.isArray(payload)) return { jobs: payload, total: payload.length, totalPages: 1 };
  if (payload && Array.isArray(payload.jobs)) {
    return {
      jobs: payload.jobs,
      total: payload.total ?? payload.jobs.length,
      totalPages: payload.totalPages ?? 1,
    };
  }
  return { jobs: [], total: 0, totalPages: 1 };
};

export default function BrowseJob() {
  const navigate = useNavigate();
  const currentUserId = localStorage.getItem("jobuserId");

  /* ── Filter state ─────────────────────────────────────── */
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [jobType, setJobType] = useState("");
  const [experience, setExperience] = useState("");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [minSalary, setMinSalary] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  /* ── Results state ────────────────────────────────────── */
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState("grid"); // grid | list

  /* ── Saved jobs (localStorage) ────────────────────────── */
  const [savedJobIds, setSavedJobIds] = useState([]);

  useEffect(() => {
    if (!currentUserId) return;
    const savedByUser = JSON.parse(localStorage.getItem("savedJobs") || "{}");
    setSavedJobIds(savedByUser[currentUserId] || []);
  }, [currentUserId]);

  /* ── Share modal ──────────────────────────────────────── */
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareJob, setShareJob] = useState(null);
  const [shareConversations, setShareConversations] = useState([]);
  const [shareSearch, setShareSearch] = useState("");
  const [shareSearchResults, setShareSearchResults] = useState([]);
  const [loadingShareUsers, setLoadingShareUsers] = useState(false);
  const [sendingJobTo, setSendingJobTo] = useState(null);

  /* ── Fetch jobs (server-side filters + pagination) ────── */
  const fetchJobs = useCallback(
    async (opts = {}) => {
      const {
        q = search,
        cat = category,
        jt = jobType,
        exp = experience,
        remote = remoteOnly,
        min = minSalary,
        sortBy = sort,
        pageNum = page,
      } = opts;

      try {
        setIsLoading(true);
        setError(null);

        const params = {
          page: pageNum,
          limit: 12,
          sort: sortBy,
        };
        if (q.trim()) params.q = q.trim();
        if (cat && cat !== "All") params.category = cat;
        if (jt && jt !== "All") params.jobType = jt;
        if (exp && exp !== "All") params.experienceLevel = exp;
        if (remote) params.remote = "true";
        if (min && Number(min) > 0) params.minSalary = min;

        const res = await axios.get(`${config.API_BASE_URL}api/job/jobs`, {
          params,
        });

        const { jobs: list, total: totalCount, totalPages: pages } =
          extractJobs(res.data);

        setJobs(list);
        setTotal(totalCount);
        setTotalPages(pages || 1);
      } catch (err) {
        console.error("fetchJobs:", err);
        setError("Could not load jobs. Please try again.");
        setJobs([]);
        setTotal(0);
        setTotalPages(1);
      } finally {
        setIsLoading(false);
      }
    },
    [search, category, jobType, experience, remoteOnly, minSalary, sort, page]
  );

  /* ── Debounced search ─────────────────────────────────── */
  const debouncedSearch = useMemo(
    () => debounce((q) => fetchJobs({ q, pageNum: 1 }), 450),
    [fetchJobs]
  );

  useEffect(() => {
    debouncedSearch(search);
    return () => debouncedSearch.cancel();
  }, [search, debouncedSearch]);

  /* ── Immediate refetch when other filters change ─────── */
  useEffect(() => {
    setPage(1);
    fetchJobs({ pageNum: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, jobType, experience, remoteOnly, minSalary, sort]);

  /* ── Reset all filters ────────────────────────────────── */
  const resetFilters = () => {
    setSearch("");
    setCategory("");
    setJobType("");
    setExperience("");
    setRemoteOnly(false);
    setMinSalary("");
    setSort("newest");
    setPage(1);
  };

  const activeFilterCount = [
    category && category !== "All",
    jobType && jobType !== "All",
    experience && experience !== "All",
    remoteOnly,
    minSalary && Number(minSalary) > 0,
  ].filter(Boolean).length;

  /* ── Actions ──────────────────────────────────────────── */
  const viewJobDetails = (job) => navigate(`/jobdetails/${job._id}`);

  const handleToggleSaveJob = (e, jobId) => {
    e.stopPropagation();
    if (!currentUserId) {
      toast.error("Please login to save jobs");
      navigate("/auth?type=login");
      return;
    }
    const saved = JSON.parse(localStorage.getItem("savedJobs") || "{}");
    const list = saved[currentUserId] || [];
    if (list.includes(jobId)) {
      saved[currentUserId] = list.filter((id) => id !== jobId);
      toast.success("Removed from saved");
    } else {
      saved[currentUserId] = [...list, jobId];
      toast.success("Job saved");
    }
    localStorage.setItem("savedJobs", JSON.stringify(saved));
    setSavedJobIds(saved[currentUserId]);
  };

  /* ── Share to messages ────────────────────────────────── */
  const buildJobShareMessage = (job) => {
    const url = `${window.location.origin}/jobdetails/${job._id}`;
    const lines = [
      `📌 Job Opportunity: ${job.title}`,
      `🏢 Company: ${job.company}`,
      job.location ? `📍 Location: ${job.location}` : null,
      job.jobType ? `🕒 Type: ${job.jobType}` : null,
      job.salaryRange ? `💰 Salary: ${job.salaryRange}` : null,
      job.experienceLevel ? `🎯 Experience: ${job.experienceLevel}` : null,
      "",
      job.description
        ? `${job.description.slice(0, 200)}${job.description.length > 200 ? "…" : ""}`
        : null,
      "",
      `🔗 ${url}`,
    ].filter(Boolean);
    return lines.join("\n");
  };

  const openShareToMessages = async (e, job) => {
    e.stopPropagation();
    if (!currentUserId) {
      toast.error("Please login to share jobs in messages");
      navigate("/auth?type=login");
      return;
    }
    setShareJob(job);
    setShowShareModal(true);
    setShareSearch("");
    setShareSearchResults([]);
    setLoadingShareUsers(true);
    try {
      const res = await getConversations(currentUserId);
      setShareConversations(res.data || []);
    } catch (err) {
      console.error("load conversations:", err);
      toast.error("Could not load your chats");
    } finally {
      setLoadingShareUsers(false);
    }
  };

  const searchShareUsers = async (q) => {
    setShareSearch(q);
    if (!q.trim()) {
      setShareSearchResults([]);
      return;
    }
    setLoadingShareUsers(true);
    try {
      const res = await searchUsersApi(q, currentUserId);
      setShareSearchResults(Array.isArray(res.data) ? res.data : []);
    } catch {
      setShareSearchResults([]);
    } finally {
      setLoadingShareUsers(false);
    }
  };

  const sendJobToUser = async (user) => {
    if (!user?._id || !shareJob) return;
    setSendingJobTo(user._id);
    try {
      const convoRes = await getOrCreateConversation(currentUserId, user._id);
      const conversationId = convoRes.data?._id;
      if (!conversationId) throw new Error("Conversation not created");
      await sendMessage(
        conversationId,
        currentUserId,
        buildJobShareMessage(shareJob)
      );
      toast.success(`Job sent to ${user.fullName || "user"} in Messages`);
      setShowShareModal(false);
      setShareJob(null);
      setSendingJobTo(null);
    } catch (err) {
      console.error("share failed:", err);
      toast.error("Failed to send job");
      setSendingJobTo(null);
    }
  };

  /* ── Render ───────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* ── Compact hero ─────────────────────────────────── */}
      <header className="bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <span className="inline-flex items-center gap-2 text-[11px] font-medium tracking-widest uppercase text-blue-300/90 mb-3">
            <span className="h-px w-6 bg-blue-400/60" />
            Careers
          </span>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-white">
            Find work that <span className="text-blue-300">matters.</span>
          </h1>
          <p className="mt-2 text-slate-300 text-sm max-w-lg">
            Curated opportunities from companies that value craft and growth.
          </p>
          <div className="mt-5 flex flex-wrap gap-5 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <FiBriefcase className="text-blue-300" />
              {total || jobs.length} open roles
            </span>
            <span className="flex items-center gap-1.5">
              <FiLayers className="text-blue-300" />
              {CATEGORIES.length - 1} categories
            </span>
            <span className="flex items-center gap-1.5">
              <FiTrendingUp className="text-blue-300" />
              Updated daily
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* ── Search bar + sort + filter toggle ──────────── */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-3 sm:p-4 mb-5">
          <div className="flex flex-col lg:flex-row gap-2.5">
            {/* Search */}
            <div className="relative flex-1">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search jobs, companies, or keywords…"
                className="w-full pl-10 pr-3 h-11 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition"
              />
            </div>

            {/* Sort */}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-11 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 focus:border-blue-500 focus:outline-none cursor-pointer"
            >
              {SORT_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>

            {/* Filters toggle (mobile + tablet) */}
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`h-11 px-4 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2 border transition ${
                showFilters || activeFilterCount > 0
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <FiSliders className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="h-5 min-w-5 px-1.5 rounded-full bg-white/20 text-white text-[10px] font-semibold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* View toggle */}
            <div className="hidden sm:flex items-center border border-slate-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setViewMode("grid")}
                className={`h-11 px-3 flex items-center transition ${
                  viewMode === "grid"
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
                title="Grid view"
              >
                <FiGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`h-11 px-3 flex items-center border-l border-slate-200 transition ${
                  viewMode === "list"
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
                title="List view"
              >
                <FiList className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Filter row — animated */}
          <AnimatePresence initial={false}>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 mt-4 border-t border-slate-100">
                  <FilterSelect
                    label="Category"
                    value={category}
                    onChange={setCategory}
                    options={CATEGORIES}
                  />
                  <FilterSelect
                    label="Job type"
                    value={jobType}
                    onChange={setJobType}
                    options={JOB_TYPES}
                  />
                  <FilterSelect
                    label="Experience"
                    value={experience}
                    onChange={setExperience}
                    options={EXPERIENCE_LEVELS}
                  />
                  <div>
                    <label className="block text-[12px] font-medium text-slate-600 mb-1.5">
                      Min salary
                    </label>
                    <div className="relative">
                      <FiDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="number"
                        value={minSalary}
                        onChange={(e) => setMinSalary(e.target.value)}
                        placeholder="e.g. 50000"
                        className="w-full h-10 pl-8 pr-3 rounded-lg border border-slate-200 bg-white text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4">
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={remoteOnly}
                      onChange={(e) => setRemoteOnly(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <FiMonitor className="h-3.5 w-3.5 text-slate-500" />
                    Remote only
                  </label>

                  <button
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition"
                  >
                    <FiRefreshCw className="h-3 w-3" /> Reset all
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Results header ─────────────────────────────── */}
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              {isLoading
                ? "Searching…"
                : `${total || jobs.length} result${
                    (total || jobs.length) === 1 ? "" : "s"
                  }`}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {search
                ? `Matching "${search}"`
                : activeFilterCount > 0
                ? `${activeFilterCount} filter${activeFilterCount > 1 ? "s" : ""} active`
                : "All open positions"}
            </p>
          </div>
        </div>

        {/* ── Content ────────────────────────────────────── */}
        {isLoading ? (
          <div
            className={`grid gap-4 ${
              viewMode === "grid"
                ? "md:grid-cols-2 lg:grid-cols-3"
                : "grid-cols-1"
            }`}
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <JobCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <EmptyState
            icon={<FiX className="h-5 w-5" />}
            title="Something went wrong"
            message={error}
            action={
              <button
                onClick={() => fetchJobs()}
                className="text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                Try again
              </button>
            }
          />
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={<FiSearch className="h-5 w-5" />}
            title="No jobs found"
            message="Try adjusting your search or filters to see more results."
            action={
              <button
                onClick={resetFilters}
                className="px-4 py-2 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800"
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <>
            <motion.div
              layout
              className={`grid gap-4 ${
                viewMode === "grid"
                  ? "md:grid-cols-2 lg:grid-cols-3"
                  : "grid-cols-1"
              }`}
            >
              <AnimatePresence mode="popLayout">
                {jobs.map((job, i) => (
                  <JobCard
                    key={job._id}
                    job={job}
                    index={i}
                    isSaved={savedJobIds.includes(job._id)}
                    onView={() => viewJobDetails(job)}
                    onSave={(e) => handleToggleSaveJob(e, job._id)}
                    onShare={(e) => openShareToMessages(e, job)}
                    viewMode={viewMode}
                  />
                ))}
              </AnimatePresence>
            </motion.div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <button
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    fetchJobs({ pageNum: Math.max(1, page - 1) });
                  }}
                  disabled={page === 1}
                  className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1"
                >
                  <FiChevronLeft className="h-4 w-4" /> Prev
                </button>
                <span className="text-xs text-slate-500 px-3">
                  Page <strong className="text-slate-900">{page}</strong> of{" "}
                  {totalPages}
                </span>
                <button
                  onClick={() => {
                    const next = Math.min(totalPages, page + 1);
                    setPage(next);
                    fetchJobs({ pageNum: next });
                  }}
                  disabled={page === totalPages}
                  className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1"
                >
                  Next <FiChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* ── Share Job Modal ─────────────────────────────── */}
      {showShareModal && shareJob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
          onClick={() => {
            setShowShareModal(false);
            setShareJob(null);
          }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 pt-5 pb-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Share job in Messages
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {shareJob.title} · {shareJob.company}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowShareModal(false);
                  setShareJob(null);
                }}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            <div className="px-5 py-4">
              <div className="relative mb-4">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={shareSearch}
                  onChange={(e) => searchShareUsers(e.target.value)}
                  placeholder="Search a friend by name or email…"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 text-sm text-slate-900 placeholder-slate-400 border border-slate-200 focus:bg-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="max-h-80 overflow-y-auto -mx-1">
                {loadingShareUsers ? (
                  <div className="space-y-2 p-1">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-14 rounded-xl bg-slate-100 animate-pulse"
                      />
                    ))}
                  </div>
                ) : shareSearch.trim() ? (
                  shareSearchResults.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-8">
                      No users found
                    </p>
                  ) : (
                    shareSearchResults.map((u) => (
                      <ShareRow
                        key={u._id}
                        user={u}
                        sending={sendingJobTo === u._id}
                        onSend={() => sendJobToUser(u)}
                      />
                    ))
                  )
                ) : shareConversations.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-8">
                    No recent chats. Search above to find someone.
                  </p>
                ) : (
                  shareConversations.map((convo) => {
                    const other = convo.participants?.find(
                      (p) => p._id !== currentUserId
                    );
                    if (!other) return null;
                    return (
                      <ShareRow
                        key={convo._id}
                        user={other}
                        sending={sendingJobTo === other._id}
                        onSend={() => sendJobToUser(other)}
                      />
                    );
                  })
                )}
              </div>
            </div>

            <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/60 text-xs text-slate-500">
              The recipient gets the job title, company, location, salary,
              description, and a link to the job page.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Helpers ─────────────────────────────────────────────── */

function FilterSelect({ label, value, onChange, options }) {
  return (
    <div>
      <label className="block text-[12px] font-medium text-slate-600 mb-1.5">
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-10 appearance-none bg-white border border-slate-200 rounded-lg px-3 pr-9 text-sm text-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer"
        >
          {options.map((opt) => (
            <option key={opt} value={opt === "All" ? "" : opt}>
              {opt}
            </option>
          ))}
        </select>
        <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
      </div>
    </div>
  );
}

function JobCard({ job, index, isSaved, onView, onSave, onShare, viewMode }) {
  const salary =
    job.salaryRange ||
    (job.salaryMin || job.salaryMax
      ? `${job.currency || "INR"} ${job.salaryMin || 0}–${job.salaryMax || 0}`
      : "");

  if (viewMode === "list") {
    return (
      <motion.article
        layout
        custom={index}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        onClick={onView}
        className="group bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition p-4 flex items-center gap-4 cursor-pointer"
      >
        <div className="h-12 w-12 rounded-xl bg-slate-900 text-white font-semibold flex items-center justify-center flex-shrink-0 overflow-hidden">
          {job.companylogo ? (
            <img
              src={job.companylogo}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{job.company?.charAt(0) || "C"}</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition line-clamp-1">
                {job.title}
              </h3>
              <p className="text-xs text-slate-500 truncate">
                {job.company}
                {job.location ? ` · ${job.location}` : ""}
              </p>
            </div>
            <span className="flex-shrink-0 text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
              {job.jobType}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[11px] text-slate-500">
            {salary && (
              <span className="flex items-center gap-1">
                <FiDollarSign className="h-3 w-3" />
                {salary}
              </span>
            )}
            {job.category && (
              <span className="flex items-center gap-1">
                <FiLayers className="h-3 w-3" />
                {job.category}
              </span>
            )}
            {job.experienceLevel && (
              <span className="flex items-center gap-1">
                <FiBriefcase className="h-3 w-3" />
                {job.experienceLevel}
              </span>
            )}
            {job.remote && (
              <span className="text-emerald-600 font-medium">Remote</span>
            )}
            <span className="flex items-center gap-1">
              <FiClock className="h-3 w-3" />
              {formatRelative(job.createdAt)}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
          <button
            onClick={onShare}
            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50"
            title="Share"
          >
            <FiShare2 className="h-4 w-4" />
          </button>
          <button
            onClick={onSave}
            className={`p-1.5 rounded-lg ${
              isSaved
                ? "text-blue-600 bg-blue-50"
                : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            }`}
            title="Save"
          >
            <FiBookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
          </button>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      layout
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      onClick={onView}
      className="group bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/60 transition p-5 flex flex-col cursor-pointer"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-10 w-10 rounded-lg bg-slate-900 text-white text-sm font-semibold flex items-center justify-center flex-shrink-0 overflow-hidden">
            {job.companylogo ? (
              <img
                src={job.companylogo}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{job.company?.charAt(0) || "C"}</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-600 truncate">
              {job.company}
            </p>
            {job.remote && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600">
                <FiMonitor className="h-2.5 w-2.5" />
                Remote
              </span>
            )}
          </div>
        </div>
        <span className="flex-shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
          {job.jobType}
        </span>
      </div>

      <h3 className="text-base font-semibold text-slate-900 leading-snug group-hover:text-blue-600 transition line-clamp-2 mb-2">
        {job.title}
      </h3>

      <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 mb-4">
        {job.description}
      </p>

      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-slate-600 mb-4">
        {job.category && (
          <MetaItem icon={<FiLayers />} text={job.category} />
        )}
        {job.location && (
          <MetaItem icon={<FiMapPin />} text={job.location} />
        )}
        {salary && <MetaItem icon={<FiDollarSign />} text={salary} />}
        {job.experienceLevel && (
          <MetaItem icon={<FiBriefcase />} text={job.experienceLevel} />
        )}
      </div>

      <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs font-medium text-blue-600 inline-flex items-center gap-1 group-hover:gap-2 transition">
          View details <FiArrowUpRight className="h-3 w-3" />
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={onShare}
            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50"
            title="Share"
          >
            <FiShare2 className="h-4 w-4" />
          </button>
          <button
            onClick={onSave}
            className={`p-1.5 rounded-lg ${
              isSaved
                ? "text-blue-600 bg-blue-50"
                : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            }`}
            title="Save"
          >
            <FiBookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

function MetaItem({ icon, text }) {
  return (
    <div className="flex items-center gap-1.5 min-w-0">
      <span className="text-slate-400 flex-shrink-0 [&>svg]:h-3 [&>svg]:w-3">
        {icon}
      </span>
      <span className="truncate">{text}</span>
    </div>
  );
}

function EmptyState({ icon, title, message, action }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
      <div className="mx-auto h-12 w-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

function JobCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 animate-pulse">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 rounded-lg bg-slate-200" />
          <div className="h-4 w-24 rounded bg-slate-200" />
        </div>
        <div className="h-5 w-16 rounded bg-slate-200" />
      </div>
      <div className="h-5 w-3/4 rounded bg-slate-200 mb-2" />
      <div className="h-4 w-full rounded bg-slate-100 mb-2" />
      <div className="h-4 w-2/3 rounded bg-slate-100 mb-4" />
      <div className="grid grid-cols-2 gap-2">
        <div className="h-4 w-20 rounded bg-slate-100" />
        <div className="h-4 w-24 rounded bg-slate-100" />
        <div className="h-4 w-16 rounded bg-slate-100" />
        <div className="h-4 w-28 rounded bg-slate-100" />
      </div>
    </div>
  );
}

function ShareRow({ user, sending, onSend }) {
  return (
    <button
      disabled={sending}
      onClick={onSend}
      className="w-full text-left flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition disabled:opacity-60"
    >
      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center overflow-hidden flex-shrink-0">
        {user.profilePicture ? (
          <img
            src={user.profilePicture}
            alt={user.fullName}
            className="h-full w-full object-cover"
          />
        ) : (
          <FiUser className="h-4 w-4 text-white" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900 truncate">
          {user.fullName || "Unknown"}
        </p>
        <p className="text-xs text-slate-500 truncate">
          {user.headline || user.email}
        </p>
      </div>
      <span className="text-xs font-medium text-blue-600">
        {sending ? "Sending…" : "Send"}
      </span>
    </button>
  );
}

/* ── Utility ─────────────────────────────────────────────── */
function formatRelative(date) {
  if (!date) return "";
  const d = new Date(date);
  const diff = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}