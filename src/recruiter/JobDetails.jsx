import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import JobApplications from './recruiterDashboard/JobApplications';
import { FaBriefcase, FaMapMarkerAlt, FaMoneyBillWave, FaUserTie, FaCalendarAlt, FaArrowLeft } from 'react-icons/fa';
import config from '../config/config';

const JobDetails = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [relatedJobs, setRelatedJobs] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(true);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${config.API_BASE_URL}api/job/jobs/${jobId}`);
        setJob(response.data);
        setLoading(false);
        fetchRelatedJobs(response.data.jobType, response.data._id);
      } catch (err) {
        setError('Failed to fetch job details');
        setLoading(false);
      }
    };

    const fetchRelatedJobs = async (jobType, currentJobId) => {
      try {
        setRelatedLoading(true);
        const response = await axios.get(`${config.API_BASE_URL}api/job/jobs?jobType=${jobType}`);
        // Filter out the current job and limit to 3 related jobs
        const filteredJobs = response.data.filter(job => job._id !== currentJobId).slice(0, 3);
        setRelatedJobs(filteredJobs);
        setRelatedLoading(false);
      } catch (err) {
        console.error('Failed to fetch related jobs', err);
        setRelatedLoading(false);
      }
    };

    fetchJobDetails();
  }, [jobId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative max-w-md" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-gray-700 text-lg">Job not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center text-blue-600 hover:text-blue-800 transition-colors mb-4"
          >
            <FaArrowLeft className="mr-2" />
            Back
          </button>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
              <div className="flex items-center mt-2 text-gray-600">
                <span className="flex items-center mr-4">
                  <FaBriefcase className="mr-1" />
                  {job.company}
                </span>
                <span className="flex items-center">
                  <FaMapMarkerAlt className="mr-1" />
                  {job.location}
                </span>
              </div>
            </div>
            <div className="mt-4 md:mt-0">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                {job.jobType}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Main Job Content */}
          <div className="lg:w-2/3">
            {/* Job Overview Card */}
            <div className="bg-white shadow rounded-lg overflow-hidden mb-6">
              <div className="p-6">
                <div className="flex items-start">
                  {job.companylogo && (
                    <img
                      src={job.companylogo}
                      alt={`${job.company} logo`}
                      className="h-16 w-16 object-contain rounded mr-4"
                    />
                  )}
                  <div>
                    <h2 className="text-xl font-semibold text-gray-800">Job Overview</h2>
                    <p className="text-gray-500 text-sm mt-1">
                      Posted on {new Date(job.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center text-gray-600 mb-1">
                      <FaMoneyBillWave className="mr-2" />
                      <span className="font-medium">Salary</span>
                    </div>
                    <p className="text-gray-800">{job.salaryRange}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center text-gray-600 mb-1">
                      <FaUserTie className="mr-2" />
                      <span className="font-medium">Experience</span>
                    </div>
                    <p className="text-gray-800">{job.experience}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center text-gray-600 mb-1">
                      <FaBriefcase className="mr-2" />
                      <span className="font-medium">Vacancies</span>
                    </div>
                    <p className="text-gray-800">{job.vacancy} position(s)</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center text-gray-600 mb-1">
                      <FaCalendarAlt className="mr-2" />
                      <span className="font-medium">Start Date</span>
                    </div>
                    <p className="text-gray-800">
                      {new Date(job.startDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Job Description */}
            <div className="bg-white shadow rounded-lg overflow-hidden mb-6">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Job Description</h2>
                <div className="prose max-w-none text-gray-700">
                  {job.description.split('\n').map((paragraph, index) => (
                    <p key={index} className="mb-4">{paragraph}</p>
                  ))}
                </div>
              </div>
            </div>

            {/* Requirements */}
            <div className="bg-white shadow rounded-lg overflow-hidden mb-6">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Requirements</h2>
                <ul className="list-disc pl-5 space-y-2 text-gray-700">
                  {job.requirements.split('\n').map((requirement, index) => (
                    <li key={index}>{requirement}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Applications */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Applications</h2>
                <JobApplications jobId={jobId} />
              </div>
            </div>
          </div>

          {/* Sidebar with Related Jobs */}
          <div className="lg:w-1/3">
            <div className="bg-white shadow rounded-lg overflow-hidden sticky top-6">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Related Jobs</h2>
                
                {relatedLoading ? (
                  <div className="flex justify-center py-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                  </div>
                ) : relatedJobs.length > 0 ? (
                  <div className="space-y-4">
                    {relatedJobs.map((relatedJob) => (
                      <div 
                        key={relatedJob._id} 
                        className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                        onClick={() => navigate(`/jobs/${relatedJob._id}`)}
                      >
                        <h3 className="font-medium text-gray-800">{relatedJob.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">{relatedJob.company}</p>
                        <div className="flex items-center mt-2 text-sm text-gray-500">
                          <FaMapMarkerAlt className="mr-1" size={12} />
                          <span>{relatedJob.location}</span>
                        </div>
                        <div className="mt-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                            {relatedJob.jobType}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No related jobs found</p>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white shadow rounded-lg overflow-hidden mt-6">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
                <div className="space-y-3">
                  <button
                    onClick={() => navigate(`/edit-job/${jobId}`)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded transition-colors"
                  >
                    Edit Job Posting
                  </button>
                  <button
                    onClick={() => navigate(`/jobs/${jobId}/applications`)}
                    className="w-full bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 py-2 px-4 rounded transition-colors"
                  >
                    View All Applications
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default JobDetails;