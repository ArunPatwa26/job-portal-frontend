import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import {
  FiArrowLeft,
  FiBookmark,
  FiMapPin,
  FiDollarSign,
  FiClock,
  FiTrash2,
  FiBriefcase,
  FiPlus,
} from 'react-icons/fi';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import config from '../config/config';

export default function SavedJobs() {
  const navigate = useNavigate();
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const currentUserId = localStorage.getItem('jobuserId');

  const fetchSavedJobs = async () => {
    try {
      if (!currentUserId) {
        setError('Please login to view saved jobs');
        setLoading(false);
        return;
      }

      const allSavedJobs = JSON.parse(localStorage.getItem('savedJobs') || '{}');
      const ids = allSavedJobs[currentUserId] || [];

      if (ids.length === 0) {
        setSavedJobs([]);
        setLoading(false);
        return;
      }

      const jobs = await Promise.all(
        ids.map((id) =>
          axios
            .get(`${config.API_BASE_URL}api/job/jobs/${id}`)
            .then((r) => r.data)
            .catch(() => null)
        )
      );

      setSavedJobs(jobs.filter(Boolean));
    } catch (err) {
      console.error(err);
      setError('Could not load saved jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId]);

  const removeSaved = (jobId) => {
    if (!currentUserId) return;
    const all = JSON.parse(localStorage.getItem('savedJobs') || '{}');
    all[currentUserId] = (all[currentUserId] || []).filter((id) => id !== jobId);
    localStorage.setItem('savedJobs', JSON.stringify(all));
    setSavedJobs((prev) => prev.filter((j) => j._id !== jobId));
    toast.success('Removed from saved');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-10 w-10 border-[3px] border-slate-200 border-t-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="max-w-sm w-full text-center bg-white p-8 rounded-2xl border border-slate-200">
          <h2 className="text-base font-semibold text-slate-900 mb-1">
            Couldn't load saved jobs
          </h2>
          <p className="text-sm text-slate-500 mb-5">{error}</p>
          <button
            onClick={() =>
              navigate(
                error === 'Please login to view saved jobs'
                  ? '/auth?type=login'
                  : -1
              )
            }
            className="px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
          >
            {error === 'Please login to view saved jobs' ? 'Sign in' : 'Go back'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
          >
            <FiArrowLeft className="h-4 w-4" /> Back
          </button>
          <h1 className="text-2xl font-semibold text-slate-900">Saved Jobs</h1>
          <span className="text-xs text-slate-500">{savedJobs.length} saved</span>
        </div>

        {savedJobs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <div className="mx-auto h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center mb-3">
              <FiBookmark className="h-6 w-6 text-blue-600" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 mb-1">
              No saved jobs yet
            </h2>
            <p className="text-sm text-slate-500 mb-5">
              Bookmark interesting jobs to review them later.
            </p>
            <button
              onClick={() => navigate('/jobs')}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              <FiPlus className="h-4 w-4" /> Browse jobs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedJobs.map((job) => (
              <div
                key={job._id}
                className="relative bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition p-5 flex flex-col"
              >
                <button
                  onClick={() => removeSaved(job._id)}
                  className="absolute top-3 right-3 p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                  title="Remove"
                >
                  <FiTrash2 className="h-4 w-4" />
                </button>

                <div className="flex items-start gap-3 mb-3">
                  {job.companylogo ? (
                    <img
                      src={job.companylogo}
                      alt=""
                      className="h-11 w-11 rounded-xl object-contain bg-slate-50 border border-slate-100 p-1"
                    />
                  ) : (
                    <div className="h-11 w-11 rounded-xl bg-slate-900 text-white font-semibold flex items-center justify-center flex-shrink-0">
                      {job.company?.charAt(0) || 'C'}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 truncate">
                      {job.title}
                    </h3>
                    <p className="text-xs text-slate-500 truncate">
                      {job.company}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-3">
                  {job.remote && (
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Remote
                    </span>
                  )}
                  {job.category && (
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                      {job.category}
                    </span>
                  )}
                  {job.experienceLevel && (
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">
                      {job.experienceLevel}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 mb-4">
                  {job.location && (
                    <div className="flex items-center gap-1.5">
                      <FiMapPin className="h-3.5 w-3.5 text-slate-400" />
                      {job.location}
                    </div>
                  )}
                  {(job.salaryRange || job.salaryMin) && (
                    <div className="flex items-center gap-1.5">
                      <FiDollarSign className="h-3.5 w-3.5 text-slate-400" />
                      {job.salaryRange ||
                        `${job.currency || 'INR'} ${job.salaryMin || 0}–${
                          job.salaryMax || 0
                        }`}
                    </div>
                  )}
                  {job.jobType && (
                    <div className="flex items-center gap-1.5">
                      <FiBriefcase className="h-3.5 w-3.5 text-slate-400" />
                      {job.jobType}
                    </div>
                  )}
                </div>

                <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    to={`/jobdetails/${job._id}`}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    View details →
                  </Link>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <FiClock className="h-3 w-3" />
                    {new Date(job.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}