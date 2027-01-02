import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  FiEdit,
  FiTrash2,
  FiEye,
  FiPlus,
  FiPlay,
  FiPause,
  FiStar,
  FiUsers,
  FiClock,
} from 'react-icons/fi';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import config from '../../config/config';

export default function RecruiterJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const navigate = useNavigate();
  const recruiterId = localStorage.getItem('jobuserId');

  const fetchJobs = useCallback(async () => {
    if (!recruiterId) return;
    try {
      setLoading(true);
      const { data } = await axios.get(
        `${config.API_BASE_URL}api/job/recruiter-job/${recruiterId}`
      );
      setJobs(Array.isArray(data) ? data : data.jobs || []);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  }, [recruiterId]);

  useEffect(() => {
    if (!recruiterId) {
      navigate('/auth');
      return;
    }
    fetchJobs();
  }, [recruiterId, navigate, fetchJobs]);

  const handleDeleteJob = async (jobId) => {
    try {
      await axios.delete(`${config.API_BASE_URL}api/job/jobs/${jobId}`);
      toast.success('Job deleted');
      fetchJobs();
      setDeleteConfirm(null);
    } catch (err) {
      toast.error('Failed to delete job');
    }
  };

  const toggleStatus = async (job) => {
    const next = job.status === 'open' ? 'paused' : 'open';
    try {
      await axios.put(`${config.API_BASE_URL}api/job/status/${job._id}`, {
        status: next,
      });
      toast.success(`Job ${next}`);
      fetchJobs();
    } catch (err) {
      toast.error('Could not update status');
    }
  };

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  const salary = (job) =>
    job.salaryRange ||
    (job.salaryMin || job.salaryMax
      ? `${job.currency || 'INR'} ${job.salaryMin || 0}–${job.salaryMax || 0}`
      : 'Not specified');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <ToastContainer position="top-right" autoClose={3000} />

      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Your Job Postings</h1>
        <Link
          to="/post-job"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          <FiPlus className="h-4 w-4" /> Post New Job
        </Link>
      </header>

      {error && (
        <div className="bg-red-50 border border-red-200 p-3 rounded-lg mb-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-10 w-10 border-[3px] border-slate-200 border-t-blue-600" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <FiEye className="mx-auto h-10 w-10 text-slate-300 mb-2" />
          <h3 className="text-sm font-semibold text-slate-900">
            No jobs posted yet
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Post a job to start receiving applications.
          </p>
          <Link
            to="/post-job"
            className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
          >
            <FiPlus className="h-4 w-4" /> Post New Job
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <ul className="divide-y divide-slate-100">
            {jobs.map((job) => {
              const status = job.status || (job.active ? 'open' : 'closed');
              return (
                <li key={job._id} className="px-4 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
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
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-semibold text-slate-900 truncate">
                            {job.title}
                          </h3>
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
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-700">
                              <FiStar className="h-2.5 w-2.5 fill-current" />
                              Featured
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {job.company} • {job.location || '—'} •{' '}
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
                            <FiClock className="h-3 w-3" /> Posted{' '}
                            {formatDate(job.createdAt)}
                          </span>
                          <span className="text-slate-400">
                            Salary: {salary(job)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      {status !== 'closed' && (
                        <button
                          onClick={() => toggleStatus(job)}
                          className={`p-2 rounded-lg ${
                            status === 'open'
                              ? 'text-amber-600 hover:bg-amber-50'
                              : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                          title={status === 'open' ? 'Pause' : 'Reopen'}
                        >
                          {status === 'open' ? (
                            <FiPause className="h-4 w-4" />
                          ) : (
                            <FiPlay className="h-4 w-4" />
                          )}
                        </button>
                      )}
                      <button
                        onClick={() => navigate(`/recruiter/jobs/${job._id}`)}
                        className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="View Job"
                      >
                        <FiEye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => navigate(`/edit-job/${job._id}`)}
                        className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg"
                        title="Edit Job"
                      >
                        <FiEdit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(job._id)}
                        className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        title="Delete Job"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {deleteConfirm === job._id && (
                    <div className="mt-3 bg-red-50 border border-red-200 rounded-lg px-4 py-3 flex items-center justify-between">
                      <p className="text-sm text-red-700">
                        Delete <strong>{job.title}</strong>? This can't be
                        undone.
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setDeleteConfirm(null)}
                          className="px-3 py-1 text-xs rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleDeleteJob(job._id)}
                          className="px-3 py-1 text-xs rounded-lg bg-red-600 text-white hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}