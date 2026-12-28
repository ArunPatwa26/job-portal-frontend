import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FiClock, FiCheckCircle, FiXCircle, FiFileText, FiBriefcase, FiCalendar, FiSearch, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { FaBuilding } from 'react-icons/fa';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import config from '../config/config'

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const userId = localStorage.getItem('jobuserId');

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await axios.get(`${config.API_BASE_URL}api/jobapply/by-user/${userId}`);
        setApplications(res.data);
      } catch (error) {
        console.error('Error fetching applications:', error);
        setError('Failed to load applications. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [userId]);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'applied':
        return <FiClock className="mr-1.5 h-4 w-4" />;
      case 'shortlisted':
        return <FiCheckCircle className="mr-1.5 h-4 w-4" />;
      case 'rejected':
        return <FiXCircle className="mr-1.5 h-4 w-4" />;
      default:
        return <FiClock className="mr-1.5 h-4 w-4" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'applied':
        return 'bg-blue-100 text-blue-800';
      case 'shortlisted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredApplications = applications.filter(app => {
    // Search filter
    const matchesSearch = app.job.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         app.job.company.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Status filter
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const toggleFilters = () => {
    setShowFilters(!showFilters);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900">My Applications</h1>
          <p className="mt-2 text-gray-600">
            Track the status of all your job applications in one place
          </p>
        </motion.div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-red-50 border-l-4 border-red-400 p-4 mb-6 rounded-r-lg"
            >
              <div className="flex">
                <div className="flex-shrink-0">
                  <FiXCircle className="h-5 w-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Search Bar */}
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search by job title or company..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Filter Button (Mobile) */}
            <button
              onClick={toggleFilters}
              className="md:hidden flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50"
            >
              <span>Filters</span>
              {showFilters ? (
                <FiChevronUp className="ml-2" />
              ) : (
                <FiChevronDown className="ml-2" />
              )}
            </button>
          </div>

          {/* Filters Panel */}
          <AnimatePresence>
            {(showFilters || window.innerWidth >= 768) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className={`mt-4 ${window.innerWidth < 768 ? 'md:hidden' : ''}`}
              >
                <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">Filter by Status</h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setStatusFilter('all')}
                      className={`px-3 py-1 rounded-full text-xs font-medium ${statusFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800'} hover:bg-gray-200 transition-colors`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setStatusFilter('applied')}
                      className={`px-3 py-1 rounded-full text-xs font-medium ${statusFilter === 'applied' ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-800'} hover:bg-blue-200 transition-colors flex items-center`}
                    >
                      <FiClock className="mr-1" />
                      Applied
                    </button>
                    <button
                      onClick={() => setStatusFilter('shortlisted')}
                      className={`px-3 py-1 rounded-full text-xs font-medium ${statusFilter === 'shortlisted' ? 'bg-green-600 text-white' : 'bg-green-100 text-green-800'} hover:bg-green-200 transition-colors flex items-center`}
                    >
                      <FiCheckCircle className="mr-1" />
                      Shortlisted
                    </button>
                    <button
                      onClick={() => setStatusFilter('rejected')}
                      className={`px-3 py-1 rounded-full text-xs font-medium ${statusFilter === 'rejected' ? 'bg-red-600 text-white' : 'bg-red-100 text-red-800'} hover:bg-red-200 transition-colors flex items-center`}
                    >
                      <FiXCircle className="mr-1" />
                      Rejected
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Applications Grid */}
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-lg shadow-sm p-6 border border-gray-200"
              >
                <Skeleton height={24} width="70%" className="mb-4" />
                <Skeleton count={3} className="mb-2" />
                <Skeleton width="40%" />
              </motion.div>
            ))}
          </motion.div>
        ) : filteredApplications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-lg shadow-sm p-8 text-center"
          >
            <div className="mx-auto h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
              <FiBriefcase className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">No applications found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || statusFilter !== 'all' 
                ? "Try adjusting your search or filter criteria"
                : "You haven't applied for any jobs yet"}
            </p>
            <div className="mt-6">
              <a
                href="/jobs"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Browse Jobs
              </a>
            </div>
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence>
              {filteredApplications.map((app) => (
                <motion.div
                  key={app._id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  whileHover={{ y: -5 }}
                  className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200 hover:shadow-md transition-all"
                >
                  <div className="p-6">
                    <div className="flex justify-between items-start">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{app.job.title}</h3>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                          app.status
                        )}`}
                      >
                        {getStatusIcon(app.status)}
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </span>
                    </div>

                    <div className="mt-4 space-y-3">
                      <div className="flex items-center text-sm text-gray-600">
                        <FaBuilding className="flex-shrink-0 mr-2 text-gray-500" />
                        <span>{app.job.company}</span>
                      </div>

                      <div className="flex items-center text-sm text-gray-600">
                        <FiCalendar className="flex-shrink-0 mr-2 text-gray-500" />
                        <span>
                          Applied on {new Date(app.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between items-center">
                      <a
                        href={`http://localhost:3000/resumes/${app.resumeLink}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-500"
                      >
                        <FiFileText className="mr-1.5 h-4 w-4" />
                        View Resume
                      </a>
                      <a
                        href={`/jobdetails/${app.job._id}`}
                        className="text-sm font-medium text-gray-600 hover:text-gray-500"
                      >
                        View Job
                      </a>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Stats Section */}
        {!loading && applications.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mt-12 bg-white rounded-lg shadow-sm p-6 border border-gray-200"
          >
            <h3 className="text-lg font-medium text-gray-900 mb-4">Application Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500">Total Applications</p>
                <p className="text-2xl font-semibold text-blue-600">{applications.length}</p>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500">Applied</p>
                <p className="text-2xl font-semibold text-blue-600">
                  {applications.filter(a => a.status === 'applied').length}
                </p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500">Shortlisted</p>
                <p className="text-2xl font-semibold text-green-600">
                  {applications.filter(a => a.status === 'shortlisted').length}
                </p>
              </div>
              <div className="bg-red-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500">Rejected</p>
                <p className="text-2xl font-semibold text-red-600">
                  {applications.filter(a => a.status === 'rejected').length}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}