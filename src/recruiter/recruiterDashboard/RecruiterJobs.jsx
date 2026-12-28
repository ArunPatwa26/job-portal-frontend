import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiEdit, FiTrash2, FiEye, FiPlus } from 'react-icons/fi';
import { toast } from 'react-hot-toast';          // switched lib
import config from '../../config/config';

export default function RecruiterJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const navigate = useNavigate();

  // grab recruiterId only once on mount
  const recruiterId = localStorage.getItem('jobuserId');

  /* ---------------- helpers ---------------- */

  const fetchJobs = useCallback(async () => {
    if (!recruiterId) return;
    try {
      setLoading(true);
      const { data } = await axios.get(
        `${config.API_BASE_URL}api/job/recruiter-job/${recruiterId}`
      );
      setJobs(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  }, [recruiterId]);

  useEffect(() => {
    // redirect if someone reaches the page without logging‑in
    if (!recruiterId) {
      navigate('/auth');
      return;
    }
    fetchJobs();
  }, [recruiterId, navigate, fetchJobs]);

  const handleDeleteJob = async (jobId) => {
    try {
      await axios.delete(
        `${config.API_BASE_URL}api/job/jobs/${jobId}`
      );
      toast.success('Job deleted successfully');
      fetchJobs();               // refresh list
      setDeleteConfirm(null);    // close dialog
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete job');
    }
  };

  /* ---------------- jsx ---------------- */

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Your Job Postings</h1>
      </header>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" />
        </div>
      ) : jobs.length === 0 ? (
        /* empty‑state card */
        <div className="bg-white shadow rounded-lg p-6 text-center">
          <FiEye className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-lg font-medium text-gray-900">
            No jobs posted yet
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by posting a new job opening.
          </p>
          <div className="mt-6">
            <Link
              to="/post-job"
              className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
            >
              <FiPlus className="mr-2" />
              Post New Job
            </Link>
          </div>
        </div>
      ) : (
        /* list of jobs */
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <ul className="divide-y divide-gray-200">
            {jobs.map((job) => (
              <li key={job._id}>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    {/* left side */}
                    <div className="flex items-center">
                      {job.companylogo && (
                        <img
                          className="h-10 w-10 rounded-full object-cover mr-4"
                          src={`${job.companylogo}`}
                          alt={job.company}
                        />
                      )}
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">
                          {job.title}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {job.company} • {job.location} • {job.jobType}
                        </p>
                      </div>
                    </div>

                    {/* actions */}
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => navigate(`/recruiter/jobs/${job._id}`)}
                        className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full"
                        title="View Job"
                      >
                        <FiEye className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() =>
                          navigate(`/edit-job/${job._id}`)
                        }
                        className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-full"
                        title="Edit Job"
                      >
                        <FiEdit className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(job._id)}
                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full"
                        title="Delete Job"
                      >
                        <FiTrash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>

                  {/* meta line */}
                  <div className="mt-2 sm:flex sm:justify-between">
                    <div className="sm:flex">
                      <p className="text-sm text-gray-500">
                        <span className="mr-2">Posted:</span>
                        {formatDate(job.createdAt)}
                      </p>
                      <p className="mt-2 sm:mt-0 sm:ml-6 text-sm text-gray-500">
                        <span className="mr-2">Salary:</span>
                        {job.salaryRange || 'Not specified'}
                      </p>
                    </div>
                    <p className="mt-2 sm:mt-0 text-sm text-gray-500">
                      <span className="mr-2">Status:</span>
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          job.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {job.status}
                      </span>
                    </p>
                  </div>
                </div>

                {/* delete confirmation */}
                {deleteConfirm === job._id && (
                  <div className="bg-gray-50 px-4 py-4 sm:px-6 border-t border-gray-200 flex justify-between items-center">
                    <p className="text-sm text-gray-700">
                      Are you sure you want to delete this job posting?
                    </p>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setDeleteConfirm(null)}
                        className="px-3 py-1 text-sm rounded-md border border-gray-300 bg-white hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleDeleteJob(job._id)}
                        className="px-3 py-1 text-sm rounded-md text-white bg-red-600 hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
