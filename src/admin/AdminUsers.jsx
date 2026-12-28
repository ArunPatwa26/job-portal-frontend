import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiSearch, FiBriefcase, FiFileText } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import config from '../config/config';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userJobs, setUserJobs] = useState([]);
  const [userPosts, setUserPosts] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const usersPerPage = 10;

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch(`${config.API_BASE_URL}api/users/`);
        const data = await response.json();
        // Filter out admin users
        const nonAdminUsers = data.filter(user => user.role !== 'admin');
        setUsers(nonAdminUsers);
        setFilteredUsers(nonAdminUsers);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching users:', error);
        toast.error('Failed to load users');
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  useEffect(() => {
    const results = users.filter(user =>
      user.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredUsers(results);
    setCurrentPage(1);
  }, [searchTerm, users]);

  const fetchUserDetails = async (userId, role) => {
    setLoadingDetails(true);
    setSelectedUser(null);
    
    try {
      // Get user details
      const userRes = await fetch(`${config.API_BASE_URL}api/users/${userId}`);
      const userData = await userRes.json();
      
      let jobsData = [];
      let postsData = [];
      
      // If recruiter, get their posted jobs
      if (role === 'recruiter') {
        const jobsRes = await fetch(`${config.API_BASE_URL}api/job/recruiter-job/${userId}`);
        jobsData = await jobsRes.json();
      }
      
      // Get user posts (both users and recruiters can have posts)
      const postsRes = await fetch(`${config.API_BASE_URL}api/jobpost/user/${userId}`);
      postsData = await postsRes.json();
      
      setSelectedUser(userData);
      setUserJobs(jobsData);
      setUserPosts(postsData);
    } catch (error) {
      console.error('Error fetching user details:', error);
      toast.error('Failed to load user details');
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleDelete = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const response = await fetch(`${config.API_BASE_URL}api/users/delete/${userId}`, {
          method: 'DELETE'
        });
        
        if (response.ok) {
          setUsers(users.filter(user => user._id !== userId));
          setFilteredUsers(filteredUsers.filter(user => user._id !== userId));
          toast.success('User deleted successfully');
          if (selectedUser && selectedUser._id === userId) {
            setSelectedUser(null);
          }
        } else {
          toast.error('Failed to delete user');
        }
      } catch (error) {
        console.error('Error deleting user:', error);
        toast.error('Error deleting user');
      }
    }
  };

  // Pagination logic
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center">
            <FiUsers className="mr-2" /> User Management
          </h1>
        </div>

        <div className="bg-white rounded-lg shadow mb-6 p-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search users by name, email or role..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Users List */}
          <div className={`bg-white rounded-lg shadow overflow-hidden ${selectedUser ? 'lg:w-1/2' : 'w-full'}`}>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentUsers.length > 0 ? (
                    currentUsers.map(user => (
                      <tr key={user._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {user.profilePicture ? (
                              <img 
                                src={user.profilePicture} 
                                alt={user.fullName} 
                                className="h-10 w-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-medium">
                                {user.fullName?.charAt(0) || 'U'}
                              </div>
                            )}
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{user.fullName || 'N/A'}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{user.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                            ${user.role === 'recruiter' ? 'bg-green-100 text-green-800' : 
                              'bg-blue-100 text-blue-800'}`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                          <button
                            onClick={() => fetchUserDetails(user._id, user.role)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            View Details
                          </button>
                          <button
                            onClick={() => handleDelete(user._id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="px-6 py-4 text-center text-gray-500">
                        No users found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700">
                      Showing <span className="font-medium">{indexOfFirstUser + 1}</span> to{' '}
                      <span className="font-medium">
                        {Math.min(indexOfLastUser, filteredUsers.length)}
                      </span>{' '}
                      of <span className="font-medium">{filteredUsers.length}</span> results
                    </p>
                  </div>
                  <div>
                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                      >
                        Previous
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium 
                            ${currentPage === page 
                              ? 'z-10 bg-blue-50 border-blue-500 text-blue-600' 
                              : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'}`}
                        >
                          {page}
                        </button>
                      ))}
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                      >
                        Next
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Details Panel */}
          {selectedUser && (
            <div className="bg-white rounded-lg shadow p-6 lg:w-1/2">
              {loadingDetails ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center space-x-4">
                      {selectedUser.profilePicture ? (
                        <img 
                          src={selectedUser.profilePicture} 
                          alt={selectedUser.fullName} 
                          className="h-16 w-16 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-2xl font-medium">
                          {selectedUser.fullName?.charAt(0) || 'U'}
                        </div>
                      )}
                      <div>
                        <h2 className="text-xl font-bold text-gray-800">{selectedUser.fullName}</h2>
                        <p className="text-gray-600">{selectedUser.email}</p>
                        <span className={`mt-1 px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                          ${selectedUser.role === 'recruiter' ? 'bg-green-100 text-green-800' : 
                            'bg-blue-100 text-blue-800'}`}>
                          {selectedUser.role}
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={() => setSelectedUser(null)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Profile Information */}
                  <div className="mb-8">
                    <h3 className="text-lg font-medium text-gray-800 mb-4">Profile Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Bio</p>
                        <p className="text-gray-800">{selectedUser.profile?.bio || 'Not provided'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Location</p>
                        <p className="text-gray-800">{selectedUser.profile?.location || 'Not provided'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Experience</p>
                        <p className="text-gray-800">{selectedUser.profile?.experience || 'Not provided'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Job Type</p>
                        <p className="text-gray-800">{selectedUser.profile?.jobType || 'Not provided'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="text-gray-800">{selectedUser.profile?.phoneno || 'Not provided'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Member Since</p>
                        <p className="text-gray-800">{new Date(selectedUser.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>

                    {selectedUser.profile?.skills?.length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm text-gray-500">Skills</p>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {selectedUser.profile.skills.map((skill, index) => (
                            <span key={index} className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedUser.profile?.resumeLink && (
                      <div className="mt-4">
                        <p className="text-sm text-gray-500">Resume</p>
                        <a 
                          href={selectedUser.profile.resumeLink} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          View Resume
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Recruiter-specific data */}
                  {selectedUser.role === 'recruiter' && userJobs.length > 0 && (
                    <div className="mb-8">
                      <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
                        <FiBriefcase className="mr-2" /> Posted Jobs ({userJobs.length})
                      </h3>
                      <div className="space-y-4">
                        {userJobs.map(job => (
                          <div key={job._id} className="border border-gray-200 rounded-lg p-4">
                            <h4 className="font-medium">{job.title}</h4>
                            <p className="text-sm text-gray-600">{job.company}</p>
                            <div className="flex items-center mt-2 text-sm text-gray-500 space-x-4">
                              <span>{job.jobType}</span>
                              <span>{job.salaryRange}</span>
                              <span>{job.location}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* User Posts */}
                  {userPosts.length > 0 && (
                    <div>
                      <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
                        <FiFileText className="mr-2" /> Community Posts ({userPosts.length})
                      </h3>
                      <div className="space-y-4">
                        {userPosts.map(post => (
                          <div key={post._id} className="border border-gray-200 rounded-lg p-4">
                            <p className="text-gray-800 mb-2">
                              {post.description?.substring(0, 150) + (post.description?.length > 150 ? '...' : '')}
                            </p>
                            <p className="text-sm text-gray-500">
                              Posted on {new Date(post.createdAt).toLocaleDateString()}
                            </p>
                            {post.media?.length > 0 && (
                              <div className="mt-2 text-sm text-gray-500">
                                {post.media.length} {post.media.length === 1 ? 'attachment' : 'attachments'}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;