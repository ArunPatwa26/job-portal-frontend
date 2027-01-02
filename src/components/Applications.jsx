import React, { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiFileText,
  FiBriefcase,
  FiCalendar,
  FiSearch,
  FiArrowUpRight,
  FiMail,
  FiLayers,
  FiMapPin,
  FiDollarSign,
  FiFilter,
  FiInbox,
} from 'react-icons/fi';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import config from '../config/config';

/* ── Status meta ─────────────────────────────────────────── */
const STATUS_META = {
  applied: {
    label: 'Applied',
    pill: 'bg-blue-50 text-blue-700 border-blue-200',
    dot: 'bg-blue-500',
    icon: FiClock,
  },
  reviewed: {
    label: 'Reviewed',
    pill: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
    icon: FiFileText,
  },
  shortlisted: {
    label: 'Shortlisted',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
    icon: FiCheckCircle,
  },
  interviewed: {
    label: 'Interviewed',
    pill: 'bg-purple-50 text-purple-700 border-purple-200',
    dot: 'bg-purple-500',
    icon: FiLayers,
  },
  hired: {
    label: 'Hired',
    pill: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    dot: 'bg-emerald-600',
    icon: FiCheckCircle,
  },
  selected: {
    label: 'Selected',
    pill: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    dot: 'bg-emerald-600',
    icon: FiCheckCircle,
  },
  rejected: {
    label: 'Rejected',
    pill: 'bg-red-50 text-red-700 border-red-200',
    dot: 'bg-red-500',
    icon: FiXCircle,
  },
};

const getStatusMeta = (status) =>
  STATUS_META[status] || {
    label: status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Unknown',
    pill: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
    icon: FiClock,
  };

/* ── Safe array extractor ────────────────────────────────── */
const extractArray = (payload, key) => {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload[key])) return payload[key];
  if (payload && Array.isArray(payload.data)) return payload.data;
  return [];
};

/* ── Resume URL resolver (Cloudinary + legacy filename) ──── */
const getResumeUrl = (resumeLink) => {
  if (!resumeLink) return '';
  if (/^https?:\/\//i.test(resumeLink)) return resumeLink;
  const filename = resumeLink.replace(/\\/g, '/').split('/').pop();
  return `${config.API_BASE_URL.replace(/\/+$/, '')}/resumes/${filename}`;
};

export default function Applications() {
  const navigate = useNavigate();
  const userId = localStorage.getItem('jobuserId');

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  /* ── Load applications ────────────────────────────────── */
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axios.get(
          `${config.API_BASE_URL}api/jobapply/by-user/${userId}`
        );
        const list = extractArray(res.data, 'applications');
        setApplications(list);
      } catch (err) {
        console.error('fetchApplications:', err);
        setError(
          err.response?.data?.message ||
            'Failed to load applications. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    if (!userId) {
      setLoading(false);
      setError('Please sign in to view your applications.');
      return;
    }
    load();
  }, [userId]);

  /* ── Filtered list ────────────────────────────────────── */
  const filtered = useMemo(() => {
    return applications.filter((a) => {
      const title = (a.job?.title || '').toLowerCase();
      const company = (a.job?.company || '').toLowerCase();
      const q = searchTerm.toLowerCase().trim();
      const matchesSearch = !q || title.includes(q) || company.includes(q);
      const matchesStatus =
        statusFilter === 'all' || a.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, searchTerm, statusFilter]);

  /* ── Stats per status ─────────────────────────────────── */
  const counts = useMemo(() => {
    const c = {
      all: applications.length,
      applied: 0,
      reviewed: 0,
      shortlisted: 0,
      interviewed: 0,
      hired: 0,
      selected: 0,
      rejected: 0,
    };
    applications.forEach((a) => {
      if (c[a.status] !== undefined) c[a.status] += 1;
    });
    return c;
  }, [applications]);

  const statusTabs = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'applied', label: 'Applied', count: counts.applied },
    { id: 'reviewed', label: 'Reviewed', count: counts.reviewed },
    { id: 'shortlisted', label: 'Shortlisted', count: counts.shortlisted },
    { id: 'interviewed', label: 'Interviewed', count: counts.interviewed },
    {
      id: 'hired',
      label: 'Hired',
      count: counts.hired + counts.selected,
    },
    { id: 'rejected', label: 'Rejected', count: counts.rejected },
  ].filter((t) => t.id === 'all' || t.count > 0); // only show statuses that exist

  /* ── Withdraw (local only — safe) ─────────────────────── */
  const handleWithdraw = (app) => {
    if (
      !window.confirm(
        `Withdraw your application for "${app.job?.title || 'this job'}"?`
      )
    )
      return;
    // The backend doesn't have a withdraw endpoint yet — show informative toast.
    toast.info(
      'Withdraw not available yet. Contact the recruiter via Messages.'
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
      <ToastContainer position="top-right" autoClose={3000} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ── Header ─────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Career
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
              My Applications
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Track every job you've applied to — statuses update in real time.
            </p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 shadow-sm shadow-blue-500/20 self-start sm:self-auto"
          >
            <FiBriefcase className="h-4 w-4" /> Browse jobs
          </Link>
        </div>

        {/* ── Error banner ─────────────────────────────── */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3"
            >
              <FiXCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-red-800">
                  Couldn't load applications
                </p>
                <p className="text-xs text-red-600 mt-0.5">{error}</p>
              </div>
              <button
                onClick={() => window.location.reload()}
                className="text-xs font-semibold text-red-700 hover:text-red-900"
              >
                Retry
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Search + status tabs ─────────────────────── */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-3 sm:p-4 mb-6 space-y-3">
          {/* Search row */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by job title or company…"
                className="w-full h-11 pl-10 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-sm placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition"
              />
            </div>
            <button
              onClick={() => setShowMobileFilters((v) => !v)}
              className="h-11 px-4 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-slate-50 sm:hidden"
            >
              <FiFilter className="h-4 w-4" /> Filters
            </button>
          </div>

          {/* Status tabs — scrollable on mobile */}
          <div
            className={`${
              showMobileFilters ? 'block' : 'hidden sm:flex'
            } sm:flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1`}
          >
            {statusTabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setStatusFilter(t.id)}
                className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                  statusFilter === t.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {t.label}
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    statusFilter === t.id
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Content ──────────────────────────────────── */}
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : applications.length === 0 ? (
          <EmptyState
            icon={<FiInbox className="h-6 w-6" />}
            title="No applications yet"
            message="Once you apply to a job, it will show up here so you can track its progress."
            action={
              <button
                onClick={() => navigate('/jobs')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
              >
                <FiBriefcase className="h-4 w-4" /> Browse jobs
              </button>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<FiSearch className="h-6 w-6" />}
            title="No matches"
            message="No applications match your current search or status filter."
            action={
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
              <StatCard
                label="Total applications"
                value={counts.all}
                icon={<FiBriefcase />}
                accent="blue"
              />
              <StatCard
                label="In progress"
                value={
                  counts.applied +
                  counts.reviewed +
                  counts.shortlisted +
                  counts.interviewed
                }
                icon={<FiClock />}
                accent="amber"
              />
              <StatCard
                label="Offers"
                value={counts.hired + counts.selected}
                icon={<FiCheckCircle />}
                accent="emerald"
              />
              <StatCard
                label="Rejected"
                value={counts.rejected}
                icon={<FiXCircle />}
                accent="red"
              />
            </div>

            {/* Application grid */}
            <motion.div
              layout
              className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {filtered.map((app, i) => (
                  <ApplicationCard
                    key={app._id}
                    app={app}
                    index={i}
                    onViewJob={() =>
                      app.job?._id &&
                      navigate(`/jobdetails/${app.job._id}`)
                    }
                    onWithdraw={() => handleWithdraw(app)}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Application card ────────────────────────────────────── */
function ApplicationCard({ app, index, onViewJob, onWithdraw }) {
  const job = app.job || {};
  const meta = getStatusMeta(app.status);
  const StatusIcon = meta.icon;
  const resumeUrl = getResumeUrl(app.resumeLink);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.2) }}
      className="group bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 hover:shadow-md hover:shadow-slate-200/60 transition p-5 flex flex-col"
    >
      {/* Top row — logo + status */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          {job.companylogo ? (
            <img
              src={job.companylogo}
              alt=""
              className="h-11 w-11 rounded-lg object-contain bg-slate-50 border border-slate-100 p-1 flex-shrink-0"
            />
          ) : (
            <div className="h-11 w-11 rounded-lg bg-slate-900 text-white text-sm font-semibold flex items-center justify-center flex-shrink-0">
              {job.company?.charAt(0) || 'C'}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900 line-clamp-2 leading-tight group-hover:text-blue-600 transition">
              {job.title || 'Job no longer available'}
            </h3>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              {job.company || '—'}
            </p>
          </div>
        </div>
        <span
          className={`flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${meta.pill}`}
        >
          <StatusIcon className="h-3 w-3" />
          {meta.label}
        </span>
      </div>

      {/* Meta strip */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 mb-4">
        {job.location && (
          <span className="flex items-center gap-1">
            <FiMapPin className="h-3 w-3" /> {job.location}
          </span>
        )}
        {job.jobType && (
          <span className="flex items-center gap-1">
            <FiBriefcase className="h-3 w-3" /> {job.jobType}
          </span>
        )}
        {(job.salaryRange || job.salaryMin) && (
          <span className="flex items-center gap-1">
            <FiDollarSign className="h-3 w-3" />
            {job.salaryRange ||
              `${job.currency || 'INR'} ${job.salaryMin || 0}–${
                job.salaryMax || 0
              }`}
          </span>
        )}
        <span className="flex items-center gap-1">
          <FiCalendar className="h-3 w-3" />
          Applied{' '}
          {new Date(app.createdAt).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </span>
      </div>

      {/* Footer actions */}
      <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {resumeUrl ? (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-blue-600 transition"
            >
              <FiFileText className="h-3.5 w-3.5" /> Resume
            </a>
          ) : (
            <span className="text-xs text-slate-400">No resume</span>
          )}
          <span className="text-slate-300">·</span>
          <button
            onClick={onWithdraw}
            className="text-xs font-medium text-slate-500 hover:text-red-600 transition"
          >
            Withdraw
          </button>
        </div>
        <button
          onClick={onViewJob}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 group-hover:gap-1.5 transition-all"
        >
          View job <FiArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.article>
  );
}

/* ── Stat card ───────────────────────────────────────────── */
function StatCard({ label, value, icon, accent = 'blue' }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    amber: 'bg-amber-50 text-amber-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    red: 'bg-red-50 text-red-600',
  };
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3">
      <div
        className={`h-10 w-10 rounded-xl flex items-center justify-center ${
          colors[accent] || colors.blue
        }`}
      >
        <span className="[&>svg]:h-4 [&>svg]:w-4">{icon}</span>
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
          {label}
        </p>
        <p className="text-lg font-semibold text-slate-900 leading-tight">
          {value.toLocaleString()}
        </p>
      </div>
    </div>
  );
}

/* ── Empty state ─────────────────────────────────────────── */
function EmptyState({ icon, title, message, action }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
      <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ── Skeleton ────────────────────────────────────────────── */
function CardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 animate-pulse">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-lg bg-slate-200" />
          <div className="space-y-1.5">
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="h-3 w-20 rounded bg-slate-100" />
          </div>
        </div>
        <div className="h-5 w-16 rounded-full bg-slate-200" />
      </div>
      <div className="h-3 w-full rounded bg-slate-100 mb-2" />
      <div className="h-3 w-2/3 rounded bg-slate-100 mb-4" />
      <div className="pt-3 border-t border-slate-100 flex justify-between">
        <div className="h-3 w-16 rounded bg-slate-100" />
        <div className="h-3 w-20 rounded bg-slate-100" />
      </div>
    </div>
  );
}