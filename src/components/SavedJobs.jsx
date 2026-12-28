import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  FiArrowLeft,
  FiBookmark,
  FiMapPin,
  FiDollarSign,
  FiClock,
  FiTrash2,
} from 'react-icons/fi';
import config from '../config/config';

export default function SavedJobs() {
  const navigate = useNavigate();
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const currentUserId = localStorage.getItem('jobuserId');

  useEffect(() => {
    const fetchSavedJobs = async () => {
      try {
        if (!currentUserId) {
          setError('Please login to view saved jobs');
          setLoading(false);
          return;
        }

        // Get saved jobs from localStorage (map format)
        const allSavedJobs = JSON.parse(localStorage.getItem('savedJobs') || '{}');
        const userSavedJobIds = allSavedJobs[currentUserId] || [];

        if (userSavedJobIds.length === 0) {
          setSavedJobs([]);
          setLoading(false);
          return;
        }

        // Fetch job details
        const jobs = await Promise.all(
          userSavedJobIds.map(jobId =>
            axios.get(`${config.API_BASE_URL}api/job/jobs/${jobId}`)
              .then(res => res.data)
              .catch(err => {
                console.error(`Error fetching job ${jobId}:`, err);
                return null;
              })
          )
        );

        setSavedJobs(jobs.filter(job => job !== null));
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchSavedJobs();
  }, [currentUserId]);

  const handleRemoveSavedJob = (jobId) => {
    if (!currentUserId) return;

    const allSavedJobs = JSON.parse(localStorage.getItem('savedJobs') || '{}');
    const userSavedJobIds = allSavedJobs[currentUserId] || [];

    const updatedUserJobs = userSavedJobIds.filter(id => id !== jobId);
    allSavedJobs[currentUserId] = updatedUserJobs;

    localStorage.setItem('savedJobs', JSON.stringify(allSavedJobs));

    setSavedJobs(prev => prev.filter(job => job._id !== jobId));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Loading saved jobs...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md text-center bg-white p-8 rounded-xl shadow-md">
          <h2 className="text-xl font-bold text-red-600 mb-2">Error loading saved jobs</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          {error === 'Please login to view saved jobs' ? (
            <button
              onClick={() => navigate('/auth?type=login')}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Login
            </button>
          ) : (
            <button
              onClick={() => navigate(-1)}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Go Back
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-blue-600 hover:text-blue-800"
          >
            <FiArrowLeft className="mr-2" />
            Back
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Saved Jobs</h1>
          <div className="w-8"></div>
        </div>

        {savedJobs.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-8 text-center">
            <FiBookmark className="mx-auto text-gray-400 text-5xl mb-4" />
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              {currentUserId ? 'No saved jobs yet' : 'Login to view saved jobs'}
            </h2>
            <p className="text-gray-600 mb-6">
              {currentUserId
                ? 'Save jobs you\'re interested in to view them here later.'
                : 'Your saved jobs will appear here once you login.'}
            </p>
            <button
              onClick={() => navigate(currentUserId ? '/jobs' : '/auth?type=login')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {currentUserId ? 'Browse Jobs' : 'Login Now'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedJobs.map(job => (
              <div key={job._id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow relative">
                <button
                  onClick={() => handleRemoveSavedJob(job._id)}
                  className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-red-50"
                  title="Remove from saved"
                >
                  <FiTrash2 size={18} />
                </button>

                <div className="p-6">
                  <div className="flex items-start">
                    {job.companylogo && (
                      <img
                        src={job.companylogo}
                        alt={`${job.company} logo`}
                        className="h-12 w-12 object-contain mr-4 rounded-lg"
                      />
                    )}
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-1">{job.title}</h3>
                      <p className="text-gray-600">{job.company}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 my-4">
                    <span className="flex items-center text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      <FiMapPin className="mr-1" /> {job.location}
                    </span>
                    {job.salaryRange && (
                      <span className="flex items-center text-sm bg-green-100 text-green-800 px-2 py-1 rounded">
                        <FiDollarSign className="mr-1" /> {job.salaryRange}
                      </span>
                    )}
                    <span className="flex items-center text-sm bg-purple-100 text-purple-800 px-2 py-1 rounded">
                      <FiClock className="mr-1" /> {job.jobType}
                    </span>
                  </div>

                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => navigate(`/jobdetails/${job._id}`)}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      View Details
                    </button>
                    <span className="text-sm text-gray-500">
                      Posted on {new Date(job.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
