import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiFilter, FiUser, FiMail, FiPhone, FiBriefcase, FiMapPin, FiX, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import config from '../../config/config';

export default function AllEmployee() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ skills: '', experience: '', jobType: '', location: '' });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get(`${config.API_BASE_URL}api/users/?role=user`);
        const userRoleUsers = response.data.filter(user => user.role === 'user');
        setUsers(userRoleUsers);
        setFilteredUsers(userRoleUsers);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch users');
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    let results = users;
    if (searchTerm) {
      results = results.filter(user =>
        user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.profile?.skills && user.profile.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (filters.skills) {
      results = results.filter(user =>
        user.profile?.skills && user.profile.skills.some(skill => skill.toLowerCase().includes(filters.skills.toLowerCase()))
      );
    }
    if (filters.experience) {
      results = results.filter(user =>
        user.profile?.experience && user.profile.experience.toLowerCase().includes(filters.experience.toLowerCase())
      );
    }
    if (filters.jobType) {
      results = results.filter(user =>
        user.profile?.jobType && user.profile.jobType.toLowerCase().includes(filters.jobType.toLowerCase())
      );
    }
    if (filters.location) {
      results = results.filter(user =>
        user.profile?.location && user.profile.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }
    if (selectedUser) {
      const stillExists = results.find(u => u._id === selectedUser._id);
      if (!stillExists) setSelectedUser(null);
    }
    setFilteredUsers(results);
  }, [searchTerm, filters, users]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({ skills: '', experience: '', jobType: '', location: '' });
    setSearchTerm('');
  };

  const toggleMobileFilters = () => setMobileFiltersOpen(!mobileFiltersOpen);
  const viewUserDetails = (user) => setSelectedUser(user);
  const closeUserDetails = () => setSelectedUser(null);

  // if (loading) {
  //   return (
  //     <div className="flex justify-center items-center h-screen">
  //       <motion.div
  //         animate={{ rotate: 360 }}
  //         transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
  //         className="rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-500"
  //       ></motion.div>
  //     </div>
  //   );
  // }

  // if (error) {
  //   return (
  //     <motion.div
  //       initial={{ opacity: 0 }}
  //       animate={{ opacity: 1 }}
  //       className="max-w-7xl mx-auto px-4 py-8"
  //     >
  //       <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4 rounded-r-lg">
  //         <div className="flex">
  //           <div className="flex-shrink-0">
  //             <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
  //               <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
  //             </svg>
  //           </div>
  //           <div className="ml-3">
  //             <p className="text-sm text-red-700">{error}</p>
  //           </div>
  //         </div>
  //       </div>
  //     </motion.div>
  //   );
  // }

  return (
    <div className=" relative ">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-3xl font-bold text-gray-900 mb-8"
        >
          Browse Candidates
        </motion.h1>
        
        {/* Search and Filter Section */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white shadow-lg rounded-xl p-6 mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Search Bar */}
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search by name, skills, or email..."
                className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-lg leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            {/* Filter Button (Mobile) */}
            <button 
              onClick={toggleMobileFilters}
              className="md:hidden flex items-center justify-center px-4 py-3 border border-gray-200 rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-colors"
            >
              <FiFilter className="mr-2" />
              Filters {mobileFiltersOpen ? <FiChevronUp className="ml-1" /> : <FiChevronDown className="ml-1" />}
            </button>
            
            {/* Reset Button */}
            <button 
              onClick={resetFilters}
              className="px-4 py-3 border border-transparent text-sm font-medium rounded-lg text-indigo-700 bg-indigo-100 hover:bg-indigo-200 transition-colors"
            >
              Reset Filters
            </button>
          </div>
          
          {/* Expanded Filters (Mobile) */}
          <AnimatePresence>
            {mobileFiltersOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="md:hidden overflow-hidden"
              >
                <div className="grid grid-cols-1 gap-4 mt-4">
                  <div>
                    <label htmlFor="mobile-skills" className="block text-sm font-medium text-gray-700 mb-1">Skills</label>
                    <input
                      type="text"
                      id="mobile-skills"
                      name="skills"
                      placeholder="e.g. React, Node.js"
                      className="block w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      value={filters.skills}
                      onChange={handleFilterChange}
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="mobile-experience" className="block text-sm font-medium text-gray-700 mb-1">Experience</label>
                    <input
                      type="text"
                      id="mobile-experience"
                      name="experience"
                      placeholder="e.g. fresher, 2 years"
                      className="block w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      value={filters.experience}
                      onChange={handleFilterChange}
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="mobile-jobType" className="block text-sm font-medium text-gray-700 mb-1">Job Type</label>
                    <select
                      id="mobile-jobType"
                      name="jobType"
                      className="block w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      value={filters.jobType}
                      onChange={handleFilterChange}
                    >
                      <option value="">Any</option>
                      <option value="full-time">Full-time</option>
                      <option value="part-time">Part-time</option>
                      <option value="contract">Contract</option>
                      <option value="internship">Internship</option>
                      <option value="remote">Remote</option>
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="mobile-location" className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                    <input
                      type="text"
                      id="mobile-location"
                      name="location"
                      placeholder="e.g. New York"
                      className="block w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      value={filters.location}
                      onChange={handleFilterChange}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Expanded Filters (Desktop) */}
          <div className="hidden md:grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
            <div>
              <label htmlFor="skills" className="block text-sm font-medium text-gray-700 mb-1">Skills</label>
              <input
                type="text"
                id="skills"
                name="skills"
                placeholder="e.g. React, Node.js"
                className="block w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 transition"
                value={filters.skills}
                onChange={handleFilterChange}
              />
            </div>
            
            <div>
              <label htmlFor="experience" className="block text-sm font-medium text-gray-700 mb-1">Experience</label>
              <input
                type="text"
                id="experience"
                name="experience"
                placeholder="e.g. fresher, 2 years"
                className="block w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 transition"
                value={filters.experience}
                onChange={handleFilterChange}
              />
            </div>
            
            <div>
              <label htmlFor="jobType" className="block text-sm font-medium text-gray-700 mb-1">Job Type</label>
              <select
                id="jobType"
                name="jobType"
                className="block w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 transition"
                value={filters.jobType}
                onChange={handleFilterChange}
              >
                <option value="">Any</option>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
                <option value="remote">Remote</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input
                type="text"
                id="location"
                name="location"
                placeholder="e.g. New York"
                className="block w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 transition"
                value={filters.location}
                onChange={handleFilterChange}
              />
            </div>
          </div>
        </motion.div>
        
        {/* Results Count */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mb-6 flex justify-between items-center"
        >
          <p className="text-sm text-gray-600">
            Showing <span className="font-medium text-indigo-600">{filteredUsers.length}</span> {filteredUsers.length === 1 ? 'candidate' : 'candidates'}
          </p>
        </motion.div>
        
        {/* Candidates List */}
        <div className="grid grid-cols-1 gap-6">
          <AnimatePresence>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user, index) => (
                <motion.div
                  key={user._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  exit={{ opacity: 0 }}
                  className="bg-white shadow-lg rounded-xl overflow-hidden hover:shadow-xl transition-all duration-300"
                >
                  <div className="p-6">
                    <div className="flex flex-col sm:flex-row items-start gap-6">
                      {/* User Avatar */}
                      <motion.div 
                        whileHover={{ scale: 1.05 }}
                        className="flex-shrink-0 cursor-pointer"
                        onClick={() => viewUserDetails(user)}
                      >
                        {user?.profilePicture ? (
                          <img 
                            src={user.profilePicture} 
                            alt={user.fullName} 
                            className="h-20 w-20 rounded-full object-cover border-2 border-white shadow-md"
                          />
                        ) : (
                          <div className="h-20 w-20 rounded-full bg-indigo-100 flex items-center justify-center border-2 border-white shadow-md">
                            <FiUser className="h-8 w-8 text-indigo-600" />
                          </div>
                        )}
                      </motion.div>
                      
                      {/* User Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                          <h2 
                            className="text-xl font-semibold text-gray-800 truncate cursor-pointer hover:text-indigo-600 transition-colors"
                            onClick={() => viewUserDetails(user)}
                          >
                            {user.fullName}
                          </h2>
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            {user.profile?.jobType || 'Available'}
                          </span>
                        </div>
                        
                        <div className="mt-2 text-sm text-gray-600 space-y-1">
                          <div className="flex items-center">
                            <FiMail className="mr-2 text-gray-400" />
                            <span className="truncate">{user.email}</span>
                          </div>
                          {user.profile?.phoneno && (
                            <div className="flex items-center">
                              <FiPhone className="mr-2 text-gray-400" />
                              <span>{user.profile.phoneno}</span>
                            </div>
                          )}
                          {user.profile?.location && (
                            <div className="flex items-center">
                              <FiMapPin className="mr-2 text-gray-400" />
                              <span>{user.profile.location}</span>
                            </div>
                          )}
                          {user.profile?.experience && (
                            <div className="flex items-center">
                              <FiBriefcase className="mr-2 text-gray-400" />
                              <span>{user.profile.experience}</span>
                            </div>
                          )}
                        </div>
                        
                        {/* Skills */}
                        {user.profile?.skills && user.profile.skills.length > 0 && (
                          <div className="mt-3">
                            <div className="flex flex-wrap gap-2">
                              {user.profile.skills.slice(0, 5).map((skill, index) => (
                                <span 
                                  key={index} 
                                  className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                                >
                                  {skill}
                                </span>
                              ))}
                              {user.profile.skills.length > 5 && (
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                  +{user.profile.skills.length - 5} more
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                        
                        {/* Actions */}
                        <div className="mt-4 flex flex-wrap gap-3">
                          <button 
                            onClick={() => viewUserDetails(user)}
                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                          >
                            View Profile
                          </button>
                          
                          {user.profile?.resumeLink && (
                            <a 
                              href={`${config.API_BASE_URL}resumes/${user.profile.resumeLink}`} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                            >
                              View Resume
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white shadow-lg rounded-xl p-8 text-center"
              >
                <div className="mx-auto h-24 w-24 text-gray-400 mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900">No candidates found</h3>
                <p className="mt-2 text-sm text-gray-500">
                  Try adjusting your search or filter criteria
                </p>
                <button
                  onClick={resetFilters}
                  className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                >
                  Reset Filters
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

       <AnimatePresence>
        {selectedUser && (
          <motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  // exit={{ opacity: 0 }}
  transition={{ duration: 0.3 }} // optional, makes fade smoother
  className="fixed inset-0 z-50 overflow-y-auto"
>

            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                <div
                  className="absolute inset-0 bg-gray-500 bg-opacity-75"
                  onClick={(e) => {
                    if (e.target === e.currentTarget) closeUserDetails();
                  }}
                />
              </div>

              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: 'spring', damping: 25 }}
                className="  inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full"
              >
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="sm:flex sm:items-start">
                    <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                      <div className="flex justify-between items-start">
                        <h3 className="text-2xl leading-6 font-bold text-gray-900 mb-4">
                          {selectedUser.fullName}
                        </h3>
                        <button
                          onClick={closeUserDetails}
                          className="text-gray-400 hover:text-gray-500 focus:outline-none"
                        >
                          <FiX className="h-6 w-6" />
                        </button>
                      </div>

                      <div className="flex flex-col md:flex-row gap-6">
                        <div className="flex-shrink-0">
                          {selectedUser?.profilePicture ? (
                            <img
                              src={selectedUser.profilePicture}
                              alt={selectedUser.fullName}
                              className="h-32 w-32 rounded-full object-cover border-4 border-white shadow-lg"
                            />
                          ) : (
                            <div className="h-32 w-32 rounded-full bg-indigo-100 flex items-center justify-center border-4 border-white shadow-lg">
                              <FiUser className="h-16 w-16 text-indigo-600" />
                            </div>
                          )}
                        </div>

                        <div className="flex-1">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="text-sm font-medium text-gray-500">Email</h4>
                              <p className="mt-1 text-sm text-gray-900">{selectedUser.email}</p>
                            </div>
                            {selectedUser.profile?.phoneno && (
                              <div>
                                <h4 className="text-sm font-medium text-gray-500">Phone</h4>
                                <p className="mt-1 text-sm text-gray-900">{selectedUser.profile.phoneno}</p>
                              </div>
                            )}
                            {selectedUser.profile?.jobType && (
                              <div>
                                <h4 className="text-sm font-medium text-gray-500">Job Type</h4>
                                <p className="mt-1 text-sm text-gray-900 capitalize">{selectedUser.profile.jobType}</p>
                              </div>
                            )}
                            {selectedUser.profile?.experience && (
                              <div>
                                <h4 className="text-sm font-medium text-gray-500">Experience</h4>
                                <p className="mt-1 text-sm text-gray-900">{selectedUser.profile.experience}</p>
                              </div>
                            )}
                            {selectedUser.profile?.location && (
                              <div>
                                <h4 className="text-sm font-medium text-gray-500">Location</h4>
                                <p className="mt-1 text-sm text-gray-900">{selectedUser.profile.location}</p>
                              </div>
                            )}
                          </div>

                          {selectedUser.profile?.bio && (
                            <div className="mt-4">
                              <h4 className="text-sm font-medium text-gray-500">About</h4>
                              <p className="mt-1 text-sm text-gray-900">{selectedUser.profile.bio}</p>
                            </div>
                          )}

                          {selectedUser.profile?.skills?.length > 0 && (
                            <div className="mt-4">
                              <h4 className="text-sm font-medium text-gray-500">Skills</h4>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {selectedUser.profile.skills.map((skill, index) => (
                                  <span
                                    key={index}
                                    className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {selectedUser.profile?.resumeLink && (
                            <div className="mt-4">
                              <a
                                href={`${config.API_BASE_URL}resumes/${selectedUser.profile.resumeLink}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                              >
                                View Resume
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="button"
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={closeUserDetails}
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}