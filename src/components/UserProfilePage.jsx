import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  FiUser, FiBriefcase, FiAward, FiMail, FiMapPin, 
  FiPhone, FiFileText, FiHeart, FiMessageSquare, FiShare2, 
  FiMoreHorizontal, FiBookmark, FiClock, FiCheckCircle, FiDownload
} from 'react-icons/fi';
import config from '../config/config';
import { formatDistanceToNow } from 'date-fns';

const UserProfilePage = () => {
  const { userId } = useParams();
  const [userData, setUserData] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [userApplications, setUserApplications] = useState([]);
  const [activeTab, setActiveTab] = useState('about');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setIsLoading(true);
        
        // Fetch user profile data
        const userResponse = await axios.get(`${config.API_BASE_URL}api/users/${userId}`);
        setUserData(userResponse.data);
        
        // Fetch user posts
        const postsResponse = await axios.get(`${config.API_BASE_URL}api/jobpost/user/${userId}?populate=user,comments.user,likes.user`);
        setUserPosts(postsResponse.data);
        
        // Fetch user job applications
        const appsResponse = await axios.get(`${config.API_BASE_URL}api/jobapply/by-user/${userId}?populate=job`);
        setUserApplications(appsResponse.data);
        
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, [userId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="text-center py-10">
        <div className="text-xl font-medium text-gray-700">User not found</div>
        <Link to="/" className="text-blue-600 hover:underline mt-2 inline-block">
          Return to home
        </Link>
      </div>
    );
  }

  const { fullName, email, role, profile, profilePicture, createdAt } = userData;
  const memberSince = new Date(createdAt).getFullYear();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Profile Header */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden mb-6">
        <div className="p-6 md:p-8 flex flex-col md:flex-row items-start">
          <div className="mb-6 md:mb-0 md:mr-8 flex-shrink-0">
            <div className="relative">
              <img
                src={profilePicture || 'https://via.placeholder.com/150'}
                alt="Profile"
                className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
              />
            </div>
          </div>
          
          <div className="flex-1 w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800">{fullName}</h1>
                <div className="flex items-center mt-2 text-gray-600">
                  <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">
                    {role}
                  </span>
                  <span className="ml-3 text-sm text-gray-500">
                    Member since {memberSince}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="mt-4 flex flex-wrap gap-2">
              {profile?.skills?.map((skill, index) => (
                <span key={index} className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('about')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'about' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            About
          </button>
          <button
            onClick={() => setActiveTab('posts')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'posts' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            Posts ({userPosts.length})
          </button>
          <button
            onClick={() => setActiveTab('applications')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'applications' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            Job Applications ({userApplications.length})
          </button>
        </nav>
      </div>
      
      {/* Tab Content */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        {activeTab === 'about' && (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Personal Information */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Personal Information</h2>
                
                <div className="flex items-start">
                  <div className="flex-shrink-0 mr-4 mt-1">
                    <FiMail className="h-5 w-5 text-gray-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Email</p>
                    <p className="text-gray-800">{email}</p>
                  </div>
                </div>
                
                {profile?.phoneno && (
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4 mt-1">
                      <FiPhone className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Phone</p>
                      <p className="text-gray-800">{profile.phoneno}</p>
                    </div>
                  </div>
                )}
                
                {profile?.location && (
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4 mt-1">
                      <FiMapPin className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Location</p>
                      <p className="text-gray-800">{profile.location}</p>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Professional Information */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Professional Information</h2>
                
                {profile?.experience && (
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4 mt-1">
                      <FiBriefcase className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Experience Level</p>
                      <p className="text-gray-800">{profile.experience}</p>
                    </div>
                  </div>
                )}
                
                {profile?.jobType && (
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4 mt-1">
                      <FiAward className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Job Type Preference</p>
                      <p className="text-gray-800">{profile.jobType}</p>
                    </div>
                  </div>
                )}
                
                {profile?.resumeLink && (
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4 mt-1">
                      <FiFileText className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Resume</p>
                      <a 
                        href={`http://localhost:3000/resumes/${profile.resumeLink}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline flex items-center"
                      >
                        <FiDownload className="mr-1" /> Download Resume
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Bio Section */}
            {profile?.bio && (
              <div className="mt-8">
                <h2 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">About</h2>
                <p className="text-gray-700 whitespace-pre-line">{profile.bio}</p>
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'posts' && (
          <div className="divide-y divide-gray-100">
            {userPosts.length > 0 ? (
              userPosts.map(post => (
                <div key={post._id} className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <img
                        src={post.user?.profilePicture || 'https://via.placeholder.com/40'}
                        alt={post.user?.fullName}
                        className="w-10 h-10 rounded-full object-cover mr-3"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {post.user?.fullName || "Anonymous User"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-800 mb-3">{post.description}</p>
                  
                  {post.media?.length > 0 && (
                    <div className="mb-3 rounded-lg overflow-hidden">
                      {post.media[0]?.mediaType === 'image' ? (
                        <img 
                          src={post.media[0].url} 
                          alt="Post media" 
                          className="w-full h-auto max-h-96 object-contain mx-auto" 
                        />
                      ) : (
                        <video 
                          src={post.media[0].url} 
                          controls 
                          className="w-full h-auto max-h-96 object-contain mx-auto"
                        />
                      )}
                    </div>
                  )}

                  <div className="flex items-center text-xs text-gray-500 space-x-4">
                    <span>{post.likes.length} likes</span>
                    <span>{post.comments.length} comments</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10 text-gray-500">
                <div className="mx-auto h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                  <FiFileText className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">No posts yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  This user hasn't shared any posts yet
                </p>
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'applications' && (
          <div className="p-6">
            {userApplications.length > 0 ? (
              <div className="space-y-4">
                {userApplications.map(application => (
                  <div key={application._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-lg text-gray-800">
                          {application.job?.title || 'Job Title Not Available'}
                        </h3>
                        <p className="text-gray-600 text-sm mt-1">
                          Applied on {new Date(application.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        application.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        application.status === 'accepted' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {application.status}
                      </span>
                    </div>
                    
                    {application.job && (
                      <div className="mt-3 flex items-center text-sm text-gray-500">
                        <FiBriefcase className="mr-2" />
                        <span>{application.job.company}</span>
                        <span className="mx-2">•</span>
                        <FiMapPin className="mr-2" />
                        <span>{application.job.location}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-gray-500">
                <div className="mx-auto h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                  <FiBriefcase className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">No job applications yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  This user hasn't applied to any jobs yet
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfilePage;