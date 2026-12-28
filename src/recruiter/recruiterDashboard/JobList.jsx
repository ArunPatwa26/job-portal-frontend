import React from 'react';
import config from '../../config/config';

const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

const JobList = ({ jobs, onViewDetails, loading }) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!jobs || jobs.length === 0) {
    return (
      <div className="bg-white shadow overflow-hidden sm:rounded-lg p-8 text-center">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <h3 className="mt-2 text-lg font-medium text-gray-900">No jobs posted yet</h3>
        <p className="mt-1 text-sm text-gray-500">
          Get started by creating a new job posting.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-lg">
      <ul className="divide-y divide-gray-200">
        {jobs.map((job) => (
          <li key={job._id}>
            <div className="px-4 py-4 sm:px-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <p className="text-sm font-medium text-blue-600 truncate">{job.title}</p>
                  <span
                    className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      job.status === 'active'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {job.status}
                  </span>
                </div>
                <div className="flex-shrink-0 flex">
                  <button
                    onClick={() => onViewDetails(job._id)}
                    className="mr-2 bg-white hover:bg-gray-50 rounded-md border border-gray-300 px-3 py-1 text-sm font-medium text-gray-700 shadow-sm"
                  >
                    View Details
                  </button>
                </div>
              </div>

              <div className="mt-2 sm:flex sm:justify-between">
                <div className="text-sm text-gray-500 flex flex-col sm:flex-row sm:space-x-4">
                  <div className="flex items-center">
                    <svg
                      className="h-5 w-5 text-gray-400 mr-1"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.95 22.95 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {job.company || 'Unknown Company'}
                  </div>

                  <div className="flex items-center mt-1 sm:mt-0">
                    <svg
                      className="h-5 w-5 text-gray-400 mr-1"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M6 2a1 1 0 00-1 1v14a1 1 0 001.447.894L10 16.118l3.553 1.776A1 1 0 0015 17V3a1 1 0 00-1-1H6z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {formatDate(job.createdAt)}
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default JobList;
