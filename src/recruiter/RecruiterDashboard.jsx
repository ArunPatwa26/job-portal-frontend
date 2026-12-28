import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import JobList from './recruiterDashboard/JobList';
import CreateJobForm from './recruiterDashboard/CreateJobForm';
import CreatePostModal from './recruiterDashboard/CreatePostModal';
import { 
  FiPlus, 
  FiUser, 
  FiBriefcase, 
  FiLogOut, 
  FiSearch,
  FiHeart,
  FiMessageCircle,
  FiShare2,
  FiChevronDown,
  FiHome
} from 'react-icons/fi';
import { 
  MdOutlineDashboard, 
  MdWorkOutline, 
  MdOutlinePeopleAlt
} from 'react-icons/md';
import { RiFileList3Line } from 'react-icons/ri';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import config from '../config/config';


export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState([]);
  const [posts, setPosts] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showPostModal, setShowPostModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [postsLoading, setPostsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const navigate = useNavigate();

  const recruiterId = localStorage.getItem('jobuserId');
  const recruiterName = localStorage.getItem('jobuserName') || 'Recruiter';
  const recruiterAvatar = localStorage.getItem('jobuserAvatar') || '';

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const jobRes = await axios.get(`${config.API_BASE_URL}api/job/recruiter-job/${recruiterId}`);
      setJobs(jobRes.data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch jobs');
      setLoading(false);
    }
  };

  const fetchPosts = async () => {
    try {
      setPostsLoading(true);
      const response = await axios.get(`${config.API_BASE_URL}api/jobpost/`);
      setPosts(response.data);
      setPostsLoading(false);
    } catch (err) {
      console.error('Error fetching posts:', err);
      setPostsLoading(false);
    }
  };

  useEffect(() => {
    if (!recruiterId) {
      navigate('/auth');
    } else {
      fetchJobs();
      fetchPosts();
    }
  }, [recruiterId]);

  const handleJobCreated = (newJob) => {
    setJobs([newJob, ...jobs]);
    setShowCreateForm(false);
    toast.success('Job created successfully!');
  };

  const filteredJobs = jobs.filter(job =>
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPosts = posts.filter(post =>
    post.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleLogout = () => {
    localStorage.removeItem('jobuserId');
    localStorage.removeItem('usertoken');
    localStorage.removeItem('jobuserRole');
    navigate('/auth');
    toast.success('Logged out successfully');
  };

  const handleLikePost = async (postId) => {
    try {
      await axios.post(`${config.API_BASE_URL}api/jobpost/${postId}/like`, {
        userId: recruiterId
      });
      setPosts(posts.map(post => {
        if (post._id === postId) {
          const isLiked = post.likes.includes(recruiterId);
          return {
            ...post,
            likes: isLiked 
              ? post.likes.filter(id => id !== recruiterId)
              : [...post.likes, recruiterId]
          };
        }
        return post;
      }));
    } catch (err) {
      console.error('Error liking post:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ToastContainer position="top-right" autoClose={3000} />
      
      

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Search Bar - Always visible */}
        <div className="mb-6">
          <div className="relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md h-10"
              placeholder={`Search ${activeTab === 'community' ? 'posts' : 'jobs'}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${activeTab === 'dashboard' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            <MdOutlineDashboard className="inline mr-2" /> Dashboard
          </button>
          <button
            onClick={() => setActiveTab('jobs')}
            className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${activeTab === 'jobs' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            <MdWorkOutline className="inline mr-2" /> Jobs
          </button>
          <button
            onClick={() => setActiveTab('community')}
            className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${activeTab === 'community' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            <MdOutlinePeopleAlt className="inline mr-2" /> Community
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <button
                onClick={() => setShowCreateForm(true)}
                className="bg-white p-4 rounded-lg shadow text-left hover:bg-gray-50 transition-all"
              >
                <div className="flex items-center">
                  <div className="p-2 rounded-full bg-indigo-100 text-indigo-600">
                    <FiPlus className="h-5 w-5" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-gray-900">Post New Job</h3>
                    <p className="text-xs text-gray-500">Create a new job listing</p>
                  </div>
                </div>
              </button>
              
              <button
                onClick={() => navigate('/all-employee')}
                className="bg-white p-4 rounded-lg shadow text-left hover:bg-gray-50 transition-all"
              >
                <div className="flex items-center">
                  <div className="p-2 rounded-full bg-green-100 text-green-600">
                    <MdOutlinePeopleAlt className="h-5 w-5" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-gray-900">Browse Candidates</h3>
                    <p className="text-xs text-gray-500">Find potential hires</p>
                  </div>
                </div>
              </button>
              
              <button
                onClick={() => navigate('/recruiter/settings')}
                className="bg-white p-4 rounded-lg shadow text-left hover:bg-gray-50 transition-all"
              >
                <div className="flex items-center">
                  <div className="p-2 rounded-full bg-purple-100 text-purple-600">
                    <FiUser className="h-5 w-5" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-gray-900">Profile Settings</h3>
                    <p className="text-xs text-gray-500">Update your profile</p>
                  </div>
                </div>
              </button>
            </div>

            {/* Recent Jobs */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900">Recent Jobs</h3>
                <button 
                  onClick={() => setActiveTab('jobs')}
                  className="text-sm text-indigo-600 hover:text-indigo-500"
                >
                  View all
                </button>
              </div>
              <div className="divide-y divide-gray-200">
                {jobs.slice(0, 3).map(job => (
                  <div key={job._id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                    <div className="flex justify-between">
                      <h4 className="text-md font-medium">{job.title}</h4>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        job.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {job.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{job.company}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      Posted on {new Date(job.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'jobs' && (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">
                {showCreateForm ? 'Create New Job' : 'Your Job Postings'}
              </h3>
              {!showCreateForm && (
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  <FiPlus className="mr-1" /> New Job
                </button>
              )}
            </div>
            
            <div className="p-6">
              {loading ? (
                <div className="flex justify-center items-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
                </div>
              ) : showCreateForm ? (
                <CreateJobForm 
                  onJobCreated={handleJobCreated} 
                  onClose={() => setShowCreateForm(false)} 
                />
              ) : (
                <JobList 
                  jobs={filteredJobs} 
                  onViewDetails={(jobId) => navigate(`/recruiter/jobs/${jobId}`)} 
                />
              )}
            </div>
          </div>
        )}

        {activeTab === 'community' && (
      <div className="space-y-4">
        {/* Create Post Button */}
        <button
          onClick={() => setShowPostModal(true)}
          className="w-full flex items-center p-4 bg-white border border-gray-200 rounded-xl shadow-sm hover:bg-gray-50 transition"
        >
          <div className="h-10 w-10 flex items-center justify-center rounded-full bg-indigo-100 mr-3">
            <FiPlus className="h-5 w-5 text-indigo-600" />
          </div>
          <span className="text-gray-500 font-medium">Create a new post...</span>
        </button>

        {/* Posts Loading Spinner */}
        {postsLoading ? (
          <div className="flex justify-center items-center h-32">
            <div className="animate-spin h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full" />
          </div>
        ) : filteredPosts.length > 0 ? (
          <div className="flex flex-col items-center space-y-6">
  {filteredPosts.map((post) => (
    <div
      key={post._id}
      className="w-[600px] h-[600px] bg-white rounded-xl shadow hover:shadow-md transition border border-gray-100 overflow-hidden flex flex-col justify-between"
    >
      {/* Post Header */}
      <div className="flex items-center px-4 py-3 border-b border-gray-100">
        <div className="h-10 w-10 rounded-full overflow-hidden bg-indigo-100 flex items-center justify-center">
          {post.user?.profilePicture ? (
            <img
              src={post.user.profilePicture}
              alt={post.user.fullName}
              className="h-full w-full object-cover"
            />
          ) : (
            <FiUser className="text-indigo-600 w-5 h-5" />
          )}
        </div>
        <div className="ml-3">
          <p className="text-sm font-semibold text-gray-800">
            {post.user?.fullName || 'Unknown User'}
          </p>
          <p className="text-xs text-gray-500">
            {new Date(post.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Post Content */}
      <div className="px-4 py-2 flex-1 ">
        <p className="text-gray-700 text-sm line-clamp-3">{post.description}</p>
      </div>

      {/* Post Media */}
      {post.media?.length > 0 && (
        <div className="h-full w-full border-t border-gray-100">
          {post.media[0].mediaType === 'image' ? (
            <img
              src={post.media[0].url}
              alt="Post media"
              className="w-full h-[500px] object-cover"
            />
          ) : (
            <div className="relative h-full w-full">
              <video
                controls
                className="absolute top-0 left-0 w-full h-full object-cover"
              >
                <source src={post.media[0].url} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          )}
        </div>
      )}

      {/* Post Actions */}
      <div className="px-4 py-2 border-t border-gray-200 flex justify-around">
        <button
          onClick={() => handleLikePost(post._id)}
          className={`flex items-center space-x-1 text-sm ${
            post.likes.includes(recruiterId)
              ? 'text-red-500'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <FiHeart className="h-4 w-4" />
          <span>{post.likes.length}</span>
        </button>
        <button className="flex items-center space-x-1 text-sm text-gray-500 hover:text-gray-700">
          <FiMessageCircle className="h-4 w-4" />
          <span>{post.comments.length}</span>
        </button>
        <button className="flex items-center space-x-1 text-sm text-gray-500 hover:text-gray-700">
          <FiShare2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  ))}
</div>

        ) : (
          <div className="bg-white shadow rounded-lg p-8 text-center">
            <div className="mx-auto h-16 w-16 rounded-full bg-indigo-100 flex items-center justify-center mb-4">
              <FiMessageCircle className="h-6 w-6 text-indigo-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">No posts found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm ? 'Try a different search term' : 'Be the first to post in the community'}
            </p>
            <div className="mt-6">
              <button
                onClick={() => setShowPostModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
              >
                <FiPlus className="mr-2" />
                Create Post
              </button>
            </div>
          </div>
        )}
      </div>
    )}

        {/* Error Message */}
        {error && (
          <div className="mt-4 bg-red-50 border-l-4 border-red-400 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Create Post Modal */}
      <CreatePostModal
        userId={recruiterId}
        posts={posts}
        setPosts={setPosts}
        showPostModal={showPostModal}
        setShowPostModal={setShowPostModal}
      />
    </div>
  );
}