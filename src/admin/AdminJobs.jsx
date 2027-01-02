import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  FiBriefcase,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiDollarSign,
  FiMapPin,
  FiEye,
  FiStar,
  FiClock,
  FiFilter,
} from 'react-icons/fi';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import config from '../config/config';

const CATEGORIES = ['All', 'Technology', 'Design', 'Marketing', 'Finance', 'Healthcare', 'Engineering', 'Other'];
const STATUS_OPTIONS = ['All', 'open', 'paused', 'closed', 'draft'];

const AdminJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const jobsPerPage = 10;

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${config.API_BASE_URL}api/job/jobs`, {
        params: { limit: 200, sort: 'newest' },
      });
      const list = Array.isArray(res.data) ? res.data : res.data?.jobs || [];
      setJobs(list);
      setFilteredJobs(list);
    } catch (err) {
      console.error('fetchJobs:', err);
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    let results = jobs.filter((job) => {
      const matchesSearch =
        job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.location?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        categoryFilter === 'All' || job.category === categoryFilter;
      const matchesStatus =
        statusFilter === 'All' || job.status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    });

    // Sort
    if (sortBy === 'newest') {
      results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'views') {
      results.sort((a, b) => (b.views || 0) - (a.views || 0));
    } else if (sortBy === 'applicants') {
      results.sort(
        (a, b) => (b.applicantsCount || 0) - (a.applicantsCount || 0)
      );
    }

    setFilteredJobs(results);
    setCurrentPage(1);
  }, [searchTerm, categoryFilter, statusFilter, sortBy, jobs]);

  const indexOfLastJob = currentPage * jobsPerPage;
  const indexOfFirstJob = indexOfLastJob - jobsPerPage;
  const currentJobs = filteredJobs.slice(indexOfFirstJob, indexOfLastJob);
  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);

  const handleDelete = async (jobId) => {
    if (!window.confirm('Delete this job permanently?')) return;
    try {
      await axios.delete(`${config.AUTH || config.API_BASE_URL}api/job/jobs/${jobId}`.replace(config.AUTH || '', ''));
      toast.success('Job deleted');
      fetchJobs();
    } catch (err) {
      // fallback in case config.AUTH wasn't defined
      try {
        await axios.delete(`${config.API_BASE_URL}api/job/jobs/${jobId}`);
        toast.success('Job deleted');
        fetchJobs();
      } catch (err2) {
        toast.error('Failed to delete job');
      }
    }
  };

  const handleToggleFeatured = async (job) => {
    try {
      await axios.put(`${config.API_BASE_URL}api/job/jobs/${job._id}`, {
        featured: !job.featured,
      });
      toast.success(`Job ${job.featured ? 'unfeatured' : 'featured'}`);
      fetchJobs();
    } catch (err) {
      toast.error('Could not update featured');
    }
  };

  const handleStatusChange = async (jobId, status) => {
    try {
      await axios.put(`${config.API_BASE_URL}api/job/status/${jobId}`, { status });
      toast.success(`Status set to ${status}`);
      fetchJobs();
    } catch (err) {
      toast.error('Could not update status');
    }
  };

  const salaryLabel = (job) => {
    if (job.salaryRange) return job.salaryRange;
    if (job.salaryMin || job.salaryMax) {
      return `${job.currency || 'INR'} ${job.salaryMin || 0}–${job.salaryMax || 0}`;
    }
    return 'Not specified';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FiBriefcase /> Job Management
            <span className="text-sm font-normal text-slate-500">
              ({jobs.length} total)
            </span>
          </h1>
          <Link
            to="/jobs/create"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium"
          >
            + Add New Job
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-5 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by title, company or location…"
              className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:border-blue-500"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Categories' : c}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:border-blue-500"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Statuses' : s}
              </option>
            ))}
          </select>
          <div className="md:col-span-4 flex items-center gap-2 text-xs text-slate-500">
            <FiFilter className="h-3 w-3" />
            <span>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-slate-200 rounded-md px-2 py-1 text-xs"
            >
              <option value="newest">Newest</option>
              <option value="views">Most views</option>
              <option value="applicants">Most applicants</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  {[
                    'Title',
                    'Company',
                    'Location',
                    'Salary',
                    'Status',
                    'Views',
                    'Posted',
                    'Actions',
                  ].map((h) => (
                    <th
                      key={h}
                      className={`px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider ${
                        h === 'Actions' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {currentJobs.length > 0 ? (
                  currentJobs.map((job) => (
                    <tr key={job._id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {job.featured && (
                            <FiStar className="h-3.5 w-3.5 text-amber-500 fill-current flex-shrink-0" />
                          )}
                          <div>
                            <div className="text-sm font-medium text-slate-900">
                              {job.title}
                            </div>
                            <div className="text-xs text-slate-500">
                              {job.jobType} · {job.category || '—'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-800">
                        {job.company || '—'}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        <span className="flex items-center gap-1">
                          <FiMapPin className="h-3.5 w-3.5 text-slate-400" />
                          {job.location || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        <span className="flex items-center gap-1">
                          <FiDollarSign className="h-3.5 w-3.5 text-slate-400" />
                          {salaryLabel(job)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={job.status || (job.active ? 'open' : 'closed')}
                          onChange={(e) =>
                            handleStatusChange(job._id, e.target.value)
                          }
                          className={`text-xs font-semibold rounded-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500/20 ${
                            job.status === 'open' || job.active
                              ? 'bg-emerald-100 text-emerald-700'
                              : job.status === 'paused'
                              ? 'bg-amber-100 text-amber-700'
                              : job.status === 'draft'
                              ? 'bg-slate-100 text-slate-600'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          <option value="open">open</option>
                          <option value="paused">paused</option>
                          <option value="draft">draft</option>
                          <option value="closed">closed</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        <span className="flex items-center gap-1">
                          <FiEye className="h-3.5 w-3.5 text-slate-400" />
                          {job.views || 0}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <FiClock className="h-3 w-3" />
                          {new Date(job.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-sm whitespace-nowrap">
                        <button
                          onClick={() => handleToggleFeatured(job)}
                          className={`mr-2 p-1.5 rounded hover:bg-amber-50 ${
                            job.featured
                              ? 'text-amber-600'
                              : 'text-slate-400'
                          }`}
                          title="Toggle featured"
                        >
                          <FiStar className="h-4 w-4 inline" />
                        </button>
                        <Link
                          to={`/edit-job/${job._id}`}
                          className="text-blue-600 hover:text-blue-900 mr-3"
                        >
                          <FiEdit2 className="inline mr-1 h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(job._id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <FiTrash2 className="inline mr-1 h-3.5 w-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-8 text-center text-sm text-slate-500"
                    >
                      No jobs match your filters
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-slate-200">
              <p className="text-sm text-slate-600">
                Showing{' '}
                <span className="font-medium">{indexOfFirstJob + 1}</span> to{' '}
                <span className="font-medium">
                  {Math.min(indexOfLastJob, filteredJobs.length)}
                </span>{' '}
                of <span className="font-medium">{filteredJobs.length}</span>
              </p>
              <nav className="inline-flex rounded-lg shadow-sm -space-x-px">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 border border-slate-300 rounded-l-lg bg-white text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-1.5 border text-sm font-medium ${
                      currentPage === page
                        ? 'bg-blue-50 border-blue-500 text-blue-600'
                        : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(p + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 border border-slate-300 rounded-r-lg bg-white text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Next
                </button>
              </nav>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminJobs;