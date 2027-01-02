import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FiPlus, FiUser, FiUsers, FiBriefcase, FiSearch, FiHeart, FiMessageCircle,
  FiEye, FiCheckCircle, FiChevronRight, FiEdit3, FiGrid, FiGlobe,
  FiRefreshCw, FiAlertCircle, FiMapPin, FiStar,
} from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../config/config";
import CreateJobForm from "./recruiterDashboard/CreateJobForm";
import CreatePostModal from "./recruiterDashboard/CreatePostModal";
import JobList from "./recruiterDashboard/JobList";

const POSTS_PAGE_SIZE = 6;

const extractArray = (payload, key) => {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload[key])) return payload[key];
  return [];
};

const getStatus = (job) => job.status || (job.active === false ? "closed" : "open");

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    : "—";

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const STATUS_STYLES = {
  open: { badge: "bg-emerald-50 text-emerald-700", bar: "bg-emerald-500" },
  paused: { badge: "bg-amber-50 text-amber-700", bar: "bg-amber-500" },
  draft: { badge: "bg-slate-100 text-slate-600", bar: "bg-slate-400" },
  closed: { badge: "bg-rose-50 text-rose-700", bar: "bg-rose-500" },
};

export default function RecruiterDashboard() {
  const navigate = useNavigate();
  const recruiterId = localStorage.getItem("jobuserId");

  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showPostModal, setShowPostModal] = useState(false);
  const [visibleCount, setVisibleCount] = useState(POSTS_PAGE_SIZE);
  const loaderRef = useRef(null);

  /* ── Data ─────────────────────────────────────────────── */
  const fetchAll = useCallback(async () => {
    if (!recruiterId) return;
    setLoading(true);
    setError(null);

    const [jobsRes, postsRes, userRes] = await Promise.allSettled([
      axios.get(`${config.API_BASE_URL}api/job/recruiter-job/${recruiterId}`),
      axios.get(`${config.API_BASE_URL}api/jobpost/`),
      axios.get(`${config.API_BASE_URL}api/users/${recruiterId}`),
    ]);

    if (jobsRes.status === "fulfilled") setJobs(extractArray(jobsRes.value.data, "jobs"));
    else setError("We couldn't load your jobs.");
    if (postsRes.status === "fulfilled") setPosts(extractArray(postsRes.value.data, "posts"));
    if (userRes.status === "fulfilled") setProfile(userRes.value.data);
    setLoading(false);
  }, [recruiterId]);

  useEffect(() => {
    if (!recruiterId) {
      navigate("/auth");
      return;
    }
    fetchAll();
  }, [recruiterId, navigate, fetchAll]);

  /* ── Derived data ─────────────────────────────────────── */
  const stats = useMemo(() => {
    const open = jobs.filter((j) => getStatus(j) === "open");
    return {
      total: jobs.length,
      open: open.length,
      views: jobs.reduce((sum, j) => sum + (j.views || 0), 0),
      applicants: jobs.reduce((sum, j) => sum + (j.applicantsCount || 0), 0),
      waiting: open.filter((j) => !j.applicantsCount),
    };
  }, [jobs]);

  const topJobs = useMemo(
    () =>
      [...jobs]
        .filter((j) => j.applicantsCount > 0)
        .sort((a, b) => b.applicantsCount - a.applicantsCount)
        .slice(0, 5),
    [jobs]
  );

  const statusCounts = useMemo(
    () =>
      jobs.reduce((acc, j) => {
        const s = getStatus(j);
        acc[s] = (acc[s] || 0) + 1;
        return acc;
      }, {}),
    [jobs]
  );

  const query = searchTerm.trim().toLowerCase();

  const filteredJobs = useMemo(
    () =>
      jobs
        .filter((j) => statusFilter === "all" || getStatus(j) === statusFilter)
        .filter(
          (j) =>
            !query ||
            [j.title, j.company, j.location].some((v) => v?.toLowerCase().includes(query))
        )
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
    [jobs, statusFilter, query]
  );

  const filteredPosts = useMemo(
    () => posts.filter((p) => !query || p.description?.toLowerCase().includes(query)),
    [posts, query]
  );

  const hasMore = visibleCount < filteredPosts.length;

  useEffect(() => {
    setVisibleCount(POSTS_PAGE_SIZE);
  }, [searchTerm, activeTab]);

  useEffect(() => {
    if (activeTab !== "community" || !loaderRef.current || !hasMore) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisibleCount((c) => c + POSTS_PAGE_SIZE);
      },
      { rootMargin: "200px" }
    );
    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [activeTab, hasMore, visibleCount, loading]);

  /* ── Actions ──────────────────────────────────────────── */
  const changeTab = (tab) => {
    setActiveTab(tab);
    setSearchTerm("");
    setShowCreateForm(false);
  };

  const openCreateForm = () => {
    setActiveTab("jobs");
    setShowCreateForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleJobCreated = (newJob) => {
    setJobs((prev) => [newJob, ...prev]);
    setShowCreateForm(false);
    toast.success("Job created");
  };

  const handleLike = async (postId) => {
    try {
      await axios.post(`${config.API_BASE_URL}api/jobpost/${postId}/like`, { userId: recruiterId });
      setPosts((prev) =>
        prev.map((p) => {
          if (p._id !== postId) return p;
          const likes = p.likes || [];
          return {
            ...p,
            likes: likes.includes(recruiterId)
              ? likes.filter((id) => id !== recruiterId)
              : [...likes, recruiterId],
          };
        })
      );
    } catch {
      toast.error("Could not like post");
    }
  };

  const openJob = (id) => navigate(`/recruiter/jobs/${id}`);
  const firstName = profile?.fullName?.split(" ")[0];

  const tabs = [
    { id: "overview", label: "Overview", icon: FiGrid },
    { id: "jobs", label: "Jobs", icon: FiBriefcase },
    { id: "community", label: "Community", icon: FiGlobe },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-24 sm:pb-10">
      <ToastContainer position="top-right" autoClose={3000} />

      <main className="mx-auto max-w-7xl space-y-5 px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
        {/* ── Welcome banner ── */}
        <header className="rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-blue-700 p-5 text-white sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <p className="text-sm text-blue-200">
                {new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
              </p>
              <h1 className="mt-1 break-words text-2xl font-semibold tracking-tight sm:text-3xl">
                {greeting()}{firstName ? `, ${firstName}` : ""}
              </h1>
              <p className="mt-2 text-sm text-blue-100">
                {loading
                  ? "Loading your hiring overview…"
                  : error
                  ? "Your hiring overview is unavailable right now."
                  : `${stats.open} open ${stats.open === 1 ? "job" : "jobs"} · ${stats.applicants} total ${stats.applicants === 1 ? "applicant" : "applicants"}`}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <button
                onClick={openCreateForm}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-blue-50"
              >
                <FiPlus /> Post a job
              </button>
              <button
                onClick={() => navigate("/applicants")}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold ring-1 ring-white/20 transition hover:bg-white/20"
              >
                <FiUsers /> Applicants
              </button>
            </div>
          </div>
        </header>

        {/* ── Tabs ── */}
        <nav className="grid grid-cols-3 gap-1 rounded-2xl border border-slate-200 bg-white p-1 sm:inline-grid sm:min-w-[420px]">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => changeTab(id)}
              aria-current={activeTab === id ? "page" : undefined}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-2 py-2.5 text-sm font-medium transition ${
                activeTab === id ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="hidden h-4 w-4 min-[380px]:block" />
              {label}
            </button>
          ))}
        </nav>

        {error && (
          <div role="alert" className="flex flex-wrap items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <FiAlertCircle /> <span className="flex-1">{error}</span>
            <button onClick={fetchAll} className="inline-flex items-center gap-1.5 font-semibold">
              <FiRefreshCw /> Try again
            </button>
          </div>
        )}

        {/* ═══ OVERVIEW ═══ */}
        {activeTab === "overview" && (
          <>
            <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Stat loading={loading} icon={FiBriefcase} label="Total jobs" value={stats.total} tone="bg-blue-50 text-blue-600" />
              <Stat loading={loading} icon={FiCheckCircle} label="Open jobs" value={stats.open} tone="bg-emerald-50 text-emerald-600" />
              <Stat loading={loading} icon={FiUsers} label="Applicants" value={stats.applicants} tone="bg-violet-50 text-violet-600" />
              <Stat loading={loading} icon={FiEye} label="Job views" value={stats.views} tone="bg-amber-50 text-amber-600" />
            </section>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <div className="min-w-0 space-y-5 lg:col-span-2">
                <Card title="Applicants by job" subtitle="Your five most applied-to roles">
                  {loading ? (
                    <Skeleton />
                  ) : topJobs.length === 0 ? (
                    <Empty text="Applicant numbers will appear here once people apply." />
                  ) : (
                    <div className="space-y-4">
                      {topJobs.map((job) => (
                        <button key={job._id} onClick={() => openJob(job._id)} className="block w-full text-left">
                          <div className="mb-1.5 flex justify-between gap-3 text-sm">
                            <span className="truncate font-medium text-slate-700">{job.title}</span>
                            <span className="font-semibold text-slate-900">{job.applicantsCount}</span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-blue-600"
                              style={{ width: `${(job.applicantsCount / topJobs[0].applicantsCount) * 100}%` }}
                            />
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </Card>

                <Card
                  title="Recent jobs"
                  subtitle="Latest roles you posted"
                  action={
                    <button onClick={() => changeTab("jobs")} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-600">
                      View all <FiChevronRight />
                    </button>
                  }
                >
                  {loading ? (
                    <Skeleton />
                  ) : jobs.length === 0 ? (
                    <Empty text={error ? "Jobs could not be loaded." : "You haven't posted a job yet."} />
                  ) : (
                    <ul className="-my-2 divide-y divide-slate-100">
                      {filteredJobs.slice(0, 5).map((job) => (
                        <li key={job._id}>
                          <button onClick={() => openJob(job._id)} className="flex w-full items-center gap-3 rounded-xl py-3 text-left hover:bg-slate-50">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-900 text-sm font-semibold text-white">
                              {job.companylogo ? (
                                <img src={job.companylogo} alt="" className="h-full w-full object-cover" />
                              ) : (
                                job.company?.charAt(0) || "C"
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                                <span className="truncate">{job.title}</span>
                                {job.featured && <FiStar className="shrink-0 fill-current text-amber-500" />}
                              </p>
                              <p className="flex items-center gap-1 text-xs text-slate-500">
                                <FiMapPin className="shrink-0" />
                                <span className="truncate">{job.location || "Location not set"}</span>
                              </p>
                            </div>
                            <span className="hidden text-xs text-slate-500 md:block">{formatDate(job.createdAt)}</span>
                            <span className="hidden w-24 text-right text-xs text-slate-500 sm:block">
                              {job.applicantsCount || 0} applied
                            </span>
                            <Badge status={getStatus(job)} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </div>

              <aside className="min-w-0 space-y-5">
                <Card title="Needs attention" subtitle="Open jobs with no applicants">
                  {loading ? (
                    <Skeleton />
                  ) : stats.waiting.length === 0 ? (
                    <Empty text={stats.open ? "Every open job has applicants." : "No open jobs right now."} />
                  ) : (
                    <div className="space-y-2">
                      {stats.waiting.slice(0, 4).map((job) => (
                        <button
                          key={job._id}
                          onClick={() => navigate(`/edit-job/${job._id}`)}
                          className="flex w-full items-center gap-3 rounded-xl bg-amber-50 p-3 text-left hover:bg-amber-100"
                        >
                          <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">{job.title}</span>
                          <FiEdit3 className="shrink-0 text-amber-700" />
                        </button>
                      ))}
                    </div>
                  )}
                </Card>

                <Card title="Job status">
                  {loading ? (
                    <Skeleton />
                  ) : jobs.length === 0 ? (
                    <Empty text="Nothing to show yet." />
                  ) : (
                    <div className="space-y-3">
                      <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
                        {Object.entries(statusCounts).map(([status, count]) => (
                          <div
                            key={status}
                            className={(STATUS_STYLES[status] || STATUS_STYLES.draft).bar}
                            style={{ width: `${(count / jobs.length) * 100}%` }}
                          />
                        ))}
                      </div>
                      {Object.entries(statusCounts).map(([status, count]) => (
                        <div key={status} className="flex items-center gap-2 text-sm">
                          <span className={`h-2.5 w-2.5 rounded-full ${(STATUS_STYLES[status] || STATUS_STYLES.draft).bar}`} />
                          <span className="flex-1 capitalize text-slate-600">{status}</span>
                          <span className="font-semibold text-slate-900">{count}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>

                <Card title="Quick actions">
                  <div className="space-y-1">
                    <Action icon={FiUsers} label="Browse candidates" onClick={() => navigate("/all-employee")} />
                    <Action icon={FiMessageCircle} label="Messages" onClick={() => navigate("/recruiter/chat")} />
                    <Action icon={FiEdit3} label="Share an update" onClick={() => setShowPostModal(true)} />
                    <Action icon={FiUser} label="Your profile" onClick={() => navigate("/recruiterprofile")} />
                  </div>
                </Card>
              </aside>
            </div>
          </>
        )}

        {/* ═══ JOBS ═══ */}
        {activeTab === "jobs" && (
          <Card
            title={showCreateForm ? "Create a new job" : "Your job postings"}
            subtitle={showCreateForm ? "Fill in the details to publish" : `${filteredJobs.length} of ${jobs.length} jobs`}
          >
            {showCreateForm ? (
              <CreateJobForm onJobCreated={handleJobCreated} onClose={() => setShowCreateForm(false)} />
            ) : (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <SearchBox value={searchTerm} onChange={setSearchTerm} placeholder="Search title, company or location" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    aria-label="Filter by status"
                    className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="all">All statuses</option>
                    <option value="open">Open</option>
                    <option value="paused">Paused</option>
                    <option value="draft">Draft</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <JobList jobs={filteredJobs} loading={loading} onViewDetails={openJob} />
              </div>
            )}
          </Card>
        )}

        {/* ═══ COMMUNITY ═══ */}
        {activeTab === "community" && (
          <div className="mx-auto max-w-2xl space-y-4">
            <SearchBox value={searchTerm} onChange={setSearchTerm} placeholder="Search posts" />
            <button
              onClick={() => setShowPostModal(true)}
              className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left text-sm text-slate-500 hover:border-blue-300"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <FiEdit3 />
              </span>
              Share an update with the community…
            </button>

            {loading ? (
              <Skeleton />
            ) : filteredPosts.length === 0 ? (
              <Empty text={query ? "No posts match your search." : "No posts yet."} />
            ) : (
              <>
                {filteredPosts.slice(0, visibleCount).map((post) => (
                  <PostCard
                    key={post._id}
                    post={post}
                    liked={post.likes?.includes(recruiterId)}
                    onLike={() => handleLike(post._id)}
                  />
                ))}
                {hasMore && <div ref={loaderRef} className="py-4 text-center text-xs text-slate-400">Loading more…</div>}
              </>
            )}
          </div>
        )}
      </main>

      {/* Floating button on phones */}
      {!showCreateForm && (
        <button
          onClick={openCreateForm}
          aria-label="Post a job"
          className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/30 sm:hidden"
        >
          <FiPlus className="h-6 w-6" />
        </button>
      )}

      <CreatePostModal
        userId={recruiterId}
        posts={posts}
        setPosts={setPosts}
        showPostModal={showPostModal}
        setShowPostModal={setShowPostModal}
      />
    </div>
  );
}

/* ── Small components ─────────────────────────────────── */

function Card({ title, subtitle, action, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Stat({ icon: Icon, label, value, tone, loading }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-3 text-2xl font-semibold text-slate-900 sm:text-3xl">
        {loading ? "…" : value.toLocaleString()}
      </p>
      <p className="text-xs text-slate-500 sm:text-sm">{label}</p>
    </div>
  );
}

function Action({ icon: Icon, label, onClick }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
        <Icon />
      </span>
      <span className="flex-1">{label}</span>
      <FiChevronRight className="text-slate-400" />
    </button>
  );
}

function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="relative flex-1">
      <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
      />
    </div>
  );
}

function Badge({ status }) {
  return (
    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${(STATUS_STYLES[status] || STATUS_STYLES.draft).badge}`}>
      {status}
    </span>
  );
}

function PostCard({ post, liked, onLike }) {
  const media = post.media?.[0];
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center gap-3 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-blue-600">
          {post.user?.profilePicture ? (
            <img src={post.user.profilePicture} alt="" className="h-full w-full object-cover" />
          ) : (
            <FiUser />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">{post.user?.fullName || "Unknown user"}</p>
          <p className="text-xs text-slate-500">{formatDate(post.createdAt)}</p>
        </div>
      </div>
      {post.description && (
        <p className="whitespace-pre-line break-words px-4 pb-3 text-sm leading-relaxed text-slate-800">{post.description}</p>
      )}
      {media?.mediaType === "image" && <img src={media.url} alt="" className="max-h-[440px] w-full bg-slate-100 object-contain" />}
      {media?.mediaType === "video" && <video src={media.url} controls playsInline className="max-h-[440px] w-full bg-black" />}
      <div className="flex items-center gap-4 border-t border-slate-100 px-4 py-2 text-sm text-slate-500">
        <button onClick={onLike} className={`inline-flex items-center gap-1.5 py-1 font-medium ${liked ? "text-rose-600" : ""}`}>
          <FiHeart className={liked ? "fill-current" : ""} /> {post.likes?.length || 0}
        </button>
        <span className="inline-flex items-center gap-1.5">
          <FiMessageCircle /> {post.comments?.length || 0} comments
        </span>
      </div>
    </article>
  );
}

function Skeleton() {
  return (
    <div className="animate-pulse space-y-3">
      <div className="h-10 rounded-xl bg-slate-100" />
      <div className="h-10 rounded-xl bg-slate-100" />
      <div className="h-10 rounded-xl bg-slate-100" />
    </div>
  );
}

function Empty({ text }) {
  return <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">{text}</p>;
}