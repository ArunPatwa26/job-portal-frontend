import React from 'react';
import {
  FiBriefcase,
  FiMapPin,
  FiEye,
  FiUsers,
  FiArrowRight,
} from 'react-icons/fi';

const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const JobList = ({ jobs, onViewDetails, loading }) => {
  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <div className="animate-spin rounded-full h-10 w-10 border-[3px] border-slate-200 border-t-blue-600" />
      </div>
    );
  }

  if (!jobs || jobs.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
        <FiBriefcase className="mx-auto h-10 w-10 text-slate-300 mb-2" />
        <h3 className="text-sm font-semibold text-slate-900">
          No jobs posted yet
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Create your first job posting to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <ul className="divide-y divide-slate-100">
        {jobs.map((job) => {
          const status = job.status || (job.active ? 'open' : 'closed');
          return (
            <li key={job._id} className="px-4 py-4 hover:bg-slate-50/60">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  {job.companylogo ? (
                    <img
                      src={job.companylogo}
                      alt=""
                      className="h-10 w-10 rounded-lg object-contain bg-slate-50 border border-slate-100 p-1 flex-shrink-0"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-lg bg-slate-900 text-white text-xs font-semibold flex items-center justify-center flex-shrink-0">
                      {job.company?.charAt(0) || 'C'}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {job.title}
                      </p>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          status === 'open'
                            ? 'bg-emerald-100 text-emerald-700'
                            : status === 'paused'
                            ? 'bg-amber-100 text-amber-700'
                            : status === 'draft'
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {status}
                      </span>
                      {job.featured && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-700">
                          FEATURED
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {job.company} · {job.location || '—'} ·{' '}
                      {job.jobType || 'Full-time'}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <FiEye className="h-3 w-3" /> {job.views || 0} views
                      </span>
                      <span className="flex items-center gap-1">
                        <FiUsers className="h-3 w-3" />{' '}
                        {job.applicantsCount || 0} applicants
                      </span>
                      <span className="flex items-center gap-1">
                        <FiMapPin className="h-3 w-3" />{' '}
                        {formatDate(job.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onViewDetails(job._id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 flex-shrink-0"
                >
                  View <FiArrowRight className="h-3 w-3" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default JobList;