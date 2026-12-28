import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  FiArrowLeft, 
  FiBriefcase, 
  FiMapPin, 
  FiDollarSign, 
  FiClock,
  FiUser,
  FiCalendar,
  FiMail,
  FiExternalLink,
  FiBookmark,
  FiShare2,
  FiCheckCircle,
  FiAward,
  FiLayers,
  FiBarChart2,
  FiX,
  FiUpload,
  FiCopy
} from 'react-icons/fi';
import { FacebookShareButton, LinkedinShareButton, TwitterShareButton, FacebookIcon, TwitterIcon, LinkedinIcon } from 'react-share';
import config from '../config/config';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [isApplying, setIsApplying] = useState(false);
  const [applicationError, setApplicationError] = useState('');
  const [applicationSuccess, setApplicationSuccess] = useState(false);
  const [showShareOptions, setShowShareOptions] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  
  const currentUserId = localStorage.getItem('jobuserId');
  const currentJobUrl = `${window.location.origin}/jobdetails/${id}`;

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        const response = await axios.get(`${config.API_BASE_URL}api/job/jobs/${id}`);
        setJob(response.data);
        
        // Check if job is saved for current user
        const savedJobsByUser = JSON.parse(localStorage.getItem('savedJobs') || '{}');
        const userSavedJobs = savedJobsByUser[currentUserId] || [];
        setSaved(userSavedJobs.includes(id));
        
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchJobDetails();
  }, [id, currentUserId]);

  const handleSaveJob = () => {
    if (!currentUserId) {
      alert('Please login to save jobs');
      navigate('/auth?type=login');
      return;
    }

    const savedJobsByUser = JSON.parse(localStorage.getItem('savedJobs') || '{}');
    const userSavedJobs = savedJobsByUser[currentUserId] || [];

    if (saved) {
      // Remove job from saved list
      const updatedJobs = userSavedJobs.filter(jobId => jobId !== id);
      savedJobsByUser[currentUserId] = updatedJobs;
    } else {
      // Add job to saved list
      if (!userSavedJobs.includes(id)) {
        savedJobsByUser[currentUserId] = [...userSavedJobs, id];
      }
    }

    localStorage.setItem('savedJobs', JSON.stringify(savedJobsByUser));
    setSaved(!saved);
  };

  const handleShareJob = () => {
    setShowShareOptions(!showShareOptions);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(currentJobUrl);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
    setShowShareOptions(false);
  };

  const handleApply = async () => {
    if (!currentUserId) {
      setApplicationError('Please login to apply for this job');
      return;
    }

    if (!resumeFile) {
      setApplicationError('Please upload your resume');
      return;
    }

    setIsApplying(true);
    setApplicationError('');
    
    try {
      const formData = new FormData();
      formData.append('resume', resumeFile);

      await axios.post(
        `${config.API_BASE_URL}api/jobapply/apply/${currentUserId}/${id}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      setApplicationSuccess(true);
      setTimeout(() => {
        setShowApplyModal(false);
        setApplicationSuccess(false);
      }, 2000);
    } catch (err) {
      setApplicationError(err.response?.data?.message || 'Failed to apply. Please try again.');
    } finally {
      setIsApplying(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type and size
      if (file.size > 5 * 1024 * 1024) {
        setApplicationError('File size should be less than 5MB');
        return;
      }
      if (!['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type)) {
        setApplicationError('Please upload a PDF or Word document');
        return;
      }
      setResumeFile(file);
      setApplicationError('');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Loading job details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md text-center bg-white p-8 rounded-xl shadow-md">
          <h2 className="text-xl font-bold text-red-600 mb-2">Error loading job details</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button 
            onClick={() => navigate(-1)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md text-center bg-white p-8 rounded-xl shadow-md">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Job not found</h2>
          <p className="text-gray-600 mb-6">The job you're looking for doesn't exist or may have been removed.</p>
          <button 
            onClick={() => navigate(-1)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Browse Other Jobs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900">Apply for {job.title}</h3>
                <button 
                  onClick={() => {
                    setShowApplyModal(false);
                    setResumeFile(null);
                    setApplicationError('');
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FiX size={24} />
                </button>
              </div>

              {applicationSuccess ? (
                <div className="text-center py-8">
                  <FiCheckCircle className="mx-auto text-green-500 text-5xl mb-4" />
                  <h4 className="text-xl font-bold text-gray-900 mb-2">Application Submitted!</h4>
                  <p className="text-gray-600">Your application has been successfully submitted.</p>
                </div>
              ) : (
                <>
                  {!currentUserId && (
                    <div className="mb-4 p-4 bg-yellow-50 text-yellow-800 rounded-lg">
                      <p>You need to be logged in to apply for this job.</p>
                      <button 
                        onClick={() => navigate('/login')}
                        className="mt-2 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600"
                      >
                        Go to Login
                      </button>
                    </div>
                  )}
                  
                  {currentUserId && (
                    <>
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Upload Resume (PDF or Word)
                        </label>
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <FiUpload className="text-gray-500 text-2xl mb-2" />
                            <p className="text-sm text-gray-500">
                              {resumeFile ? (
                                <span className="font-medium">{resumeFile.name}</span>
                              ) : (
                                <>
                                  <span className="font-medium">Click to upload</span> or drag and drop
                                </>
                              )}
                            </p>
                            <p className="text-xs text-gray-500">PDF or DOCX (Max. 5MB)</p>
                          </div>
                          <input 
                            type="file" 
                            className="hidden" 
                            onChange={handleFileChange}
                            accept=".pdf,.doc,.docx"
                          />
                        </label>
                      </div>

                      {applicationError && (
                        <div className="mb-4 text-red-600 text-sm">{applicationError}</div>
                      )}
                    </>
                  )}

                  <div className="flex justify-end space-x-3">
                    <button
                      onClick={() => {
                        setShowApplyModal(false);
                        setResumeFile(null);
                        setApplicationError('');
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    {currentUserId && (
                      <button
                        onClick={handleApply}
                        disabled={isApplying || !resumeFile}
                        className={`px-4 py-2 rounded-lg text-white ${isApplying || !resumeFile ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                      >
                        {isApplying ? 'Applying...' : 'Submit Application'}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hero Header */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center mb-6">
            <button 
              onClick={() => navigate(-1)}
              className="flex items-center text-blue-200 hover:text-white mr-6"
            >
              <FiArrowLeft className="mr-2" />
              Back to Jobs
            </button>
            <div className="flex items-center space-x-4">
              <button 
                onClick={handleSaveJob}
                className={`flex items-center px-4 py-2 rounded-full ${saved ? 'bg-blue-800 text-yellow-300' : 'bg-blue-600 text-white'} hover:bg-blue-700 transition-colors`}
              >
                <FiBookmark className="mr-2" />
                {saved ? 'Saved' : 'Save Job'}
              </button>
              
              {/* Share Button with Dropdown */}
              <div className="relative">
                <button 
                  onClick={handleShareJob}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
                >
                  <FiShare2 className="mr-2" />
                  Share
                </button>
                
                {showShareOptions && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg z-50 border border-gray-200">
                    <div className="p-2 space-y-2">
                      <FacebookShareButton 
                        url={currentJobUrl}
                        quote={`Check out this job: ${job?.title} at ${job?.company}`}
                        className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
                      >
                        <FacebookIcon size={24} round className="mr-2" />
                        Facebook
                      </FacebookShareButton>
                      <TwitterShareButton
                        url={currentJobUrl}
                        title={`${job?.title} at ${job?.company}`}
                        className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
                      >
                        <TwitterIcon size={24} round className="mr-2" />
                        Twitter
                      </TwitterShareButton>
                      <LinkedinShareButton
                        url={currentJobUrl}
                        title={job?.title}
                        summary={job?.description.substring(0, 200)}
                        source="JobConnect"
                        className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
                      >
                        <LinkedinIcon size={24} round className="mr-2" />
                        LinkedIn
                      </LinkedinShareButton>
                      <button
                        onClick={copyToClipboard}
                        className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
                      >
                        <FiCopy className="mr-2" />
                        {copySuccess ? 'Copied!' : 'Copy Link'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row items-start">
            {job.companylogo && (
              <img 
                src={job.companylogo} 
                alt={`${job.company} logo`} 
                className="h-24 w-24 object-contain bg-white p-2 rounded-lg shadow-md mr-8 mb-6 md:mb-0"
              />
            )}
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">{job.title}</h1>
              <h2 className="text-xl text-blue-200 mb-4">{job.company}</h2>
              <div className="flex flex-wrap gap-3">
                <span className="flex items-center bg-blue-600 bg-opacity-30 px-3 py-1 rounded-full">
                  <FiMapPin className="mr-1" /> {job.location}
                </span>
                <span className="flex items-center bg-blue-600 bg-opacity-30 px-3 py-1 rounded-full">
                  <FiDollarSign className="mr-1" /> {job.salaryRange}
                </span>
                <span className="flex items-center bg-blue-600 bg-opacity-30 px-3 py-1 rounded-full">
                  <FiClock className="mr-1" /> {job.jobType}
                </span>
                {job.remote && (
                  <span className="flex items-center bg-green-600 bg-opacity-30 px-3 py-1 rounded-full">
                    <FiCheckCircle className="mr-1" /> Remote Available
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 -mt-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column - Job Details */}
          <div className="flex-1">
            {/* Job Meta Card */}
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex items-start">
                  <div className="bg-blue-100 p-3 rounded-lg mr-4">
                    <FiBriefcase className="text-blue-600 text-xl" />
                  </div>
                  <div>
                    <h3 className="text-sm text-gray-500">Experience</h3>
                    <p className="font-medium">{job.experience}</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="bg-purple-100 p-3 rounded-lg mr-4">
                    <FiUser className="text-purple-600 text-xl" />
                  </div>
                  <div>
                    <h3 className="text-sm text-gray-500">Vacancy</h3>
                    <p className="font-medium">{job.vacancy} position{job.vacancy > 1 ? 's' : ''}</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="bg-green-100 p-3 rounded-lg mr-4">
                    <FiCalendar className="text-green-600 text-xl" />
                  </div>
                  <div>
                    <h3 className="text-sm text-gray-500">Start Date</h3>
                    <p className="font-medium">{new Date(job.startDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="bg-yellow-100 p-3 rounded-lg mr-4">
                    <FiAward className="text-yellow-600 text-xl" />
                  </div>
                  <div>
                    <h3 className="text-sm text-gray-500">Posted</h3>
                    <p className="font-medium">{new Date(job.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Job Description */}
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <FiLayers className="mr-2 text-blue-600" />
                Job Description
              </h3>
              <div className="prose max-w-none text-gray-700">
                {job.description.split('\n').map((paragraph, i) => (
                  <p key={i} className="mb-4">{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Requirements */}
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <FiCheckCircle className="mr-2 text-green-600" />
                Requirements
              </h3>
              <ul className="space-y-3">
                {job.requirements.split('\n').map((requirement, i) => (
                  <li key={i} className="flex items-start">
                    <span className="text-green-500 mr-2 mt-1">•</span>
                    <span className="text-gray-700">{requirement}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Responsibilities */}
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <FiBarChart2 className="mr-2 text-purple-600" />
                Key Responsibilities
              </h3>
              <ul className="space-y-3">
                {job.responsibilities?.split('\n').map((responsibility, i) => (
                  <li key={i} className="flex items-start">
                    <span className="text-purple-500 mr-2 mt-1">•</span>
                    <span className="text-gray-700">{responsibility}</span>
                  </li>
                )) || (
                  <li className="text-gray-500">No specific responsibilities listed</li>
                )}
              </ul>
            </div>

            {/* Skills */}
            {job.skills && (
              <div className="bg-white rounded-xl shadow-md p-6 mb-8">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Skills Required</h3>
                <div className="flex flex-wrap gap-2">
                  {job.skills.split(',').map((skill, i) => (
                    <span key={i} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Apply CTA */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl shadow-lg p-6 text-white">
              <div className="flex flex-col md:flex-row justify-between items-center">
                <div className="mb-4 md:mb-0">
                  <h3 className="text-xl font-bold mb-1">Ready to apply?</h3>
                  <p className="text-blue-100">Application deadline: {new Date(job.startDate).toLocaleDateString()}</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                  <button 
                    onClick={() => setShowApplyModal(true)}
                    className="px-6 py-3 bg-white text-blue-700 font-medium rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Apply Now
                  </button>
                  <button className="px-6 py-3 border border-white text-white font-medium rounded-lg hover:bg-blue-700 transition-colors">
                    Contact Recruiter
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="w-full lg:w-96 flex-shrink-0 space-y-6">
            {/* Company Card */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">About {job.company}</h3>
                {job.companylogo && (
                  <img 
                    src={job.companylogo} 
                    alt={`${job.company} logo`} 
                    className="h-16 w-16 object-contain mb-4"
                  />
                )}
                <p className="text-gray-700 mb-6">{job.companyDescription || 'A leading company in their industry with a strong focus on innovation and employee growth.'}</p>
                <button className="w-full py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
                  View Company Profile
                </button>
              </div>
              <div className="border-t border-gray-200 p-6 bg-gray-50">
                <h4 className="font-medium text-gray-900 mb-3">Recruiter Information</h4>
                <div className="flex items-center mb-4">
                  <div className="bg-gray-200 rounded-full h-10 w-10 flex items-center justify-center mr-3">
                    <FiUser className="text-gray-600" />
                  </div>
                  <div>
                    <p className="font-medium">{job.postedBy?.fullName || 'Company Recruiter'}</p>
                    <p className="text-sm text-gray-600">{job.postedBy?.position || 'HR Manager'}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center text-gray-700">
                    <FiMail className="mr-2 text-gray-500" />
                    <span>{job.postedBy?.email || 'recruiter@company.com'}</span>
                  </div>
                  <div className="flex items-center text-gray-700">
                    <FiCalendar className="mr-2 text-gray-500" />
                    <span>Member since {new Date(job.postedBy?.createdAt || '2020-01-01').toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Similar Jobs */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Similar Jobs</h3>
                <div className="space-y-4">
                  <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 transition cursor-pointer hover:shadow-md">
                    <div className="flex justify-between">
                      <h4 className="font-bold text-gray-900">Senior {job.title}</h4>
                      <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded">New</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{job.company}</p>
                    <div className="flex flex-wrap gap-2">
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">{job.location}</span>
                      <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">Full-time</span>
                    </div>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 transition cursor-pointer hover:shadow-md">
                    <h4 className="font-bold text-gray-900">{job.title} (Contract)</h4>
                    <p className="text-sm text-gray-600 mb-2">{job.company}</p>
                    <div className="flex flex-wrap gap-2">
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Remote</span>
                      <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Contract</span>
                    </div>
                  </div>
                </div>
                <button className="mt-4 w-full text-center text-blue-600 hover:text-blue-800 font-medium flex items-center justify-center">
                  View all similar jobs <FiExternalLink className="ml-2" />
                </button>
              </div>
            </div>

            {/* Job Stats */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Job Statistics</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Applications</span>
                      <span className="font-medium">124</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{width: '70%'}}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Views</span>
                      <span className="font-medium">892</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{width: '85%'}}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Days Remaining</span>
                      <span className="font-medium">12</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-yellow-500 h-2 rounded-full" style={{width: '40%'}}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}