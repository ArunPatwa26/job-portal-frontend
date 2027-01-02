import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import {
  FiArrowLeft, FiEdit, FiEye, FiUsers, FiCalendar, FiClock, FiBriefcase,
  FiMapPin, FiDollarSign, FiLayers, FiAward, FiCheckCircle, FiList, FiStar,
  FiTrendingUp, FiMonitor, FiCopy, FiChevronRight, FiPercent,
} from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../config/config";
import JobApplications from "./recruiterDashboard/JobApplications";

const extractArray = (payload, key) => {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload[key])) return payload[key];
  return [];
};

/* Accepts either a list or text with one item per line */
const toList = (value) =>
  (Array.isArray(value) ? value : String(value || "").split("\n")).filter((v) => String(v).trim());

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    : "—";

const STATUS_STYLES = {
  open: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  paused: "bg-amber-50 text-amber-700 ring-amber-200",
  draft: "bg-slate-100 text-slate-600 ring-slate-200",
  closed: "bg-rose-50 text-rose-700 ring-rose-200",
};

const MOTION_CSS = `
  .jd-up { animation: jd-up .55s cubic-bezier(.2,.8,.2,1) both; }
  @keyframes jd-up { from { opacity: 0; transform: translateY(18px); } }
  .jd-scroll { scrollbar-width: thin; scrollbar-color: rgba(148,163,184,.3) transparent; }
  @media (prefers-reduced-motion: reduce) { .jd-up { animation: none; } }
`;

export default function JobDetails() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const recruiterId = localStorage.getItem("jobuserId");

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [otherJobs, setOtherJobs] = useState([]);
  const [activeTab, setActiveTab] = useState("description");

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      setActiveTab("description");

      const [jobRes, mineRes] = await Promise.allSettled([
        axios.get(`${config.API_BASE_URL}api/job/jobs/${jobId}`),
        axios.get(`${config.API_BASE_URL}api/job/recruiter-job/${recruiterId}`),
      ]);
      if (ignore) return;

      if (jobRes.status === "fulfilled") setJob(jobRes.value.data);
      else setError(jobRes.reason?.response?.data?.message || "Failed to load job");

      const mine = mineRes.status === "fulfilled" ? extractArray(mineRes.value.data, "jobs") : [];
      setOtherJobs(mine.filter((j) => j._id !== jobId).slice(0, 3));
      setLoading(false);
    };
    load();
    return () => {
      ignore = true;
    };
  }, [jobId, recruiterId]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/jobdetails/${jobId}`);
      toast.success("Job link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  if (loading)
    return (
      <Shell>
        <div className="animate-pulse space-y-4">
          <div className="h-44 rounded-3xl bg-slate-200" />
          <div className="h-20 rounded-2xl bg-slate-200" />
          <div className="h-72 rounded-2xl bg-slate-200" />
        </div>
      </Shell>
    );

  if (error || !job)
    return (
      <Shell>
        <div className="mx-auto mt-16 max-w-sm rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <FiBriefcase className="mx-auto mb-3 h-8 w-8 text-rose-500" />
          <h2 className="font-semibold text-slate-900">{error || "Job not found"}</h2>
          <button onClick={() => navigate(-1)} className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white">
            Go back
          </button>
        </div>
      </Shell>
    );

  const status = job.status || (job.active === false ? "closed" : "open");
  const salary =
    job.salaryRange ||
    (job.salaryMin || job.salaryMax
      ? `${job.currency || "INR"} ${job.salaryMin || 0}–${job.salaryMax || 0}`
      : "Not specified");
  const paragraphs = toList(job.description);
  const requirements = toList(job.requirements);
  const responsibilities = toList(job.responsibilities);
  const skills = toList(job.skillsRequired);
  const benefits = toList(job.benefits);
  const views = job.views || 0;
  const applicants = job.applicantsCount || 0;
  const conversion = views ? `${Math.round((applicants / views) * 100)}%` : "—";

  const tabs = [
    { id: "description", label: "Description", icon: FiList },
    { id: "requirements", label: "Requirements", icon: FiCheckCircle, count: requirements.length },
    { id: "responsibilities", label: "Responsibilities", icon: FiTrendingUp, count: responsibilities.length },
    { id: "skills", label: "Skills & perks", icon: FiAward, count: skills.length + benefits.length },
    { id: "applications", label: "Applications", icon: FiUsers, count: applicants },
  ];

  return (
    <Shell>
      <ToastContainer position="top-right" autoClose={3000} />

      {/* ── Header ── */}
      <header className="jd-up relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2 text-xs text-slate-500">
          <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1 hover:text-slate-900">
            <FiArrowLeft /> Back
          </button>
          <span>·</span>
          <Link to="/my-jobs" className="hover:text-slate-900">My jobs</Link>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            {job.companylogo ? (
              <img src={job.companylogo} alt="" className="h-14 w-14 shrink-0 rounded-2xl bg-white object-contain p-1.5" />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-800 text-xl font-bold text-white">
                {job.company?.charAt(0) || "C"}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="break-words text-xl font-bold text-slate-900 sm:text-2xl">{job.title}</h1>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ring-1 ${STATUS_STYLES[status] || STATUS_STYLES.draft}`}>
                  {status}
                </span>
                {job.featured && <FiStar className="fill-current text-amber-500" aria-label="Featured" />}
              </div>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
                <Meta icon={FiBriefcase}>{job.company}</Meta>
                {job.location && <Meta icon={FiMapPin}>{job.location}</Meta>}
                {job.jobType && <Meta icon={FiClock}>{job.jobType}</Meta>}
                {job.category && <Meta icon={FiLayers}>{job.category}</Meta>}
                {job.remote && <Meta icon={FiMonitor}>Remote</Meta>}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 gap-2">
            <button onClick={copyLink} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
              <FiCopy /> Copy link
            </button>
            <button onClick={() => navigate(`/edit-job/${jobId}`)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700">
              <FiEdit /> Edit job
            </button>
          </div>
        </div>
      </header>

      {/* ── All key facts in one glance ── */}
      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-8">
        {[
          [FiDollarSign, "Salary", salary],
          [FiBriefcase, "Experience", job.experienceLevel || job.experience || "—"],
          [FiUsers, "Vacancies", job.vacancy || 1],
          [FiCalendar, "Posted", formatDate(job.createdAt)],
          [FiClock, "Deadline", formatDate(job.deadline)],
          [FiEye, "Views", views],
          [FiUsers, "Applicants", applicants],
          [FiPercent, "Conversion", conversion],
        ].map(([Icon, label, value], i) => (
          <div
            key={label}
            style={{ animationDelay: `${i * 45}ms` }}
            className="jd-up min-w-0 rounded-2xl border border-slate-200 bg-white p-3 transition-colors hover:border-slate-300"
          >
            <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-slate-500">
              <Icon className="shrink-0 text-blue-600" /> {label}
            </p>
            <p className="mt-1 break-words text-sm font-semibold text-slate-900">{value}</p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* ── Tabbed details ── */}
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white lg:col-span-9">
          <div className="jd-scroll flex gap-1 overflow-x-auto border-b border-slate-200 p-2">
            {tabs.map(({ id, label, icon: Icon, count }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                aria-pressed={activeTab === id}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  activeTab === id
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon /> {label}
                {count > 0 && <span className={`rounded-full px-1.5 text-[10px] ${activeTab === id ? "bg-white/20" : "bg-slate-100"}`}>{count}</span>}
              </button>
            ))}
          </div>

          <div className="jd-scroll max-h-[60vh] overflow-y-auto p-4 sm:p-5 lg:h-[calc(100vh-25rem)] lg:max-h-none lg:min-h-[280px]">
            {activeTab === "applications" ? (
              <div className="rounded-xl bg-white p-3 text-slate-900">
                <JobApplications jobId={jobId} />
              </div>
            ) : (
              <div key={activeTab} className="jd-up">
                {activeTab === "description" &&
                  (paragraphs.length ? (
                    <div className="space-y-3 text-[15px] leading-relaxed text-slate-700">
                      {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
                    </div>
                  ) : (
                    <Nothing />
                  ))}
                {activeTab === "requirements" && <Points items={requirements} />}
                {activeTab === "responsibilities" && <Points items={responsibilities} />}
                {activeTab === "skills" &&
                  (skills.length + benefits.length ? (
                    <div className="space-y-5">
                      <Chips title="Skills required" items={skills} tone="border-slate-200 bg-slate-100 text-slate-700" />
                      <Chips title="Benefits" items={benefits} tone="border-slate-200 bg-white text-slate-700" />
                    </div>
                  ) : (
                    <Nothing />
                  ))}
              </div>
            )}
          </div>
        </section>

        {/* ── Side column ── */}
        <aside className="space-y-4 lg:col-span-3">
          <button
            onClick={() => navigate(`/applicants?jobId=${jobId}`)}
            className="jd-up group w-full rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-blue-400"
          >
            <p className="text-3xl font-bold text-slate-900">{applicants}</p>
            <p className="flex items-center justify-between text-sm font-medium text-blue-600">
              View all applicants <FiChevronRight className="transition group-hover:translate-x-1" />
            </p>
          </button>

          <div className="jd-up rounded-2xl border border-slate-200 bg-white p-4">
            <h2 className="mb-2 text-sm font-semibold text-slate-900">Your other jobs</h2>
            {otherJobs.length === 0 ? (
              <p className="py-3 text-center text-xs text-slate-500">No other jobs yet</p>
            ) : (
              otherJobs.map((other) => (
                <button
                  key={other._id}
                  onClick={() => navigate(`/recruiter/jobs/${other._id}`)}
                  className="group flex w-full items-center gap-2 rounded-xl p-2 text-left transition hover:bg-slate-50"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-slate-800">{other.title}</span>
                    <span className="block truncate text-xs text-slate-500">{other.location || "—"}</span>
                  </span>
                  <FiChevronRight className="shrink-0 text-slate-500 group-hover:text-blue-600" />
                </button>
              ))
            )}
          </div>
        </aside>
      </div>
    </Shell>
  );
}

function Shell({ children }) {
  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-slate-50 text-slate-800">
      <style>{MOTION_CSS}</style>
      <main className="relative mx-auto max-w-7xl space-y-4 px-3 py-4 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}

function Meta({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon /> {children}
    </span>
  );
}

function Points({ items }) {
  if (!items.length) return <Nothing />;
  return (
    <ul className="grid gap-2 md:grid-cols-2">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
          <FiCheckCircle className="mt-0.5 shrink-0 text-blue-600" />
          <span className="min-w-0 break-words">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Chips({ title, items, tone }) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-slate-900">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <span key={i} className={`rounded-lg border px-3 py-1.5 text-sm ${tone}`}>{item}</span>
        ))}
      </div>
    </div>
  );
}

function Nothing() {
  return <p className="py-10 text-center text-sm text-slate-500">Nothing has been added here yet.</p>;
}