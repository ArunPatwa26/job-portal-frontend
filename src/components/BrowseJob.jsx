import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiBriefcase, FiMapPin, FiDollarSign, FiClock, FiFilter, FiX, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import axios from 'axios';
import debounce from 'lodash.debounce';
import config from '../config/config';

export default function BrowseJob() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [jobType, setJobType] = useState('');
  const [experience, setExperience] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [activeJob, setActiveJob] = useState(null);

  const categories = ['All', 'Technology', 'Design', 'Marketing', 'Finance', 'Healthcare', 'Engineering'];
  const jobTypes = ['All', 'Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'];
  const experienceLevels = ['All', 'Entry Level', 'Mid Level', 'Senior', 'Executive'];

  useEffect(() => {
    const fetchJobs = async () => {
      setIsLoading(true);
      try {
        const res = await axios.get(`${config.API_BASE_URL}api/job/jobs`);
        setJobs(res.data);
        setFilteredJobs(res.data);
      } catch (err) {
        setSearchError('Failed to load jobs. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const searchJobs = debounce(async (searchKey) => {
    if (!searchKey.trim()) {
      try {
        const res = await axios.get(`${config.API_BASE_URL}api/job/jobs`);
        setJobs(res.data);
        setFilteredJobs(res.data);
      } catch (err) {
        console.error('Failed to fetch jobs', err);
      }
      return;
    }

    setIsLoading(true);
    try {
      const res = await axios.get(`${config.API_BASE_URL}api/job/search/${encodeURIComponent(searchKey)}`);
      setJobs(res.data);
      setFilteredJobs(res.data);
      setSearchError(null);
    } catch (err) {
      setSearchError('Search failed. Please try again.');
      setFilteredJobs([]);
    } finally {
      setIsLoading(false);
    }
  }, 500);

  useEffect(() => {
    searchJobs(search);
    return () => searchJobs.cancel();
  }, [search]);

  useEffect(() => {
    const filtered = jobs.filter((job) => {
      const matchesCategory = category === '' || category === 'All' || job.category === category;
      const matchesJobType = jobType === '' || jobType === 'All' || job.jobType === jobType;
      const matchesExperience = experience === '' || experience === 'All' || job.experienceLevel === experience;
      return matchesCategory && matchesJobType && matchesExperience;
    });
    setFilteredJobs(filtered);
  }, [category, jobType, experience, jobs]);

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setJobType('');
    setExperience('');
  };

  const viewJobDetails = (job) => {
    setActiveJob(job);
  };

  const closeJobDetails = () => {
    setActiveJob(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-700 to-blue-900 text-white py-16 px-4 sm:px-6 lg:px-8 text-center">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-5xl font-bold mb-4"
        >
          Find Your <span className="text-blue-300">Dream Job</span>
        </motion.h1>
        <p className="text-xl text-blue-100">Discover thousands of job opportunities from top companies</p>
      </header>

      <main className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        {/* Search & Filters */}
        <div className="bg-white shadow-lg rounded-xl p-6 mb-10">
          <div className="relative mb-6">
            <FiSearch className="absolute top-3.5 left-4 text-gray-400" />
            <input
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Job title, company, or keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between flex-wrap gap-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center bg-blue-600 text-white px-5 py-2 rounded-lg"
            >
              <FiFilter className="mr-2" />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
              {showFilters ? <FiChevronUp className="ml-2" /> : <FiChevronDown className="ml-2" />}
            </button>

            {showFilters && (
              <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                {/* Filters */}
                {[['Category', categories, category, setCategory],
                  ['Job Type', jobTypes, jobType, setJobType],
                  ['Experience', experienceLevels, experience, setExperience]].map(([label, options, value, setter]) => (
                  <div key={label}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                    <select
                      value={value}
                      onChange={(e) => setter(e.target.value)}
                      className="block w-full border border-gray-300 rounded-lg p-2"
                    >
                      {options.map((opt) => (
                        <option key={opt} value={opt === 'All' ? '' : opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                ))}

                <div className="md:col-span-3 flex justify-end mt-2">
                  <button onClick={resetFilters} className="text-sm px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">Reset Filters</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Job Listings */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {filteredJobs.map((job) => (
              <motion.div
                key={job._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                whileHover={{ y: -5 }}
                className="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold">{job.title}</h3>
                    <p className="text-gray-600 font-medium">{job.company}</p>
                  </div>
                  <span className="bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full">{job.jobType}</span>
                </div>

                <p className="text-gray-500 text-sm mb-4 line-clamp-2">{job.description}</p>

                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center"><FiBriefcase className="mr-2" /> {job.category}</div>
                  <div className="flex items-center"><FiMapPin className="mr-2" /> {job.location}</div>
                  {job.salary && <div className="flex items-center"><FiDollarSign className="mr-2" /> {job.salary}</div>}
                  <div className="flex items-center"><FiClock className="mr-2" /> Posted {new Date(job.createdAt).toLocaleDateString()}</div>
                </div>

                <div className="pt-4 mt-4 border-t">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      viewJobDetails(job);
                    }}
                    className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    View Details
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </main>

      {/* Modal */}
      <AnimatePresence>
        {activeJob && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-gray-700 bg-opacity-75 flex justify-center items-center"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-auto p-6 relative"
            >
              <button
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                onClick={closeJobDetails}
              >
                <FiX className="text-xl" />
              </button>

              <h2 className="text-2xl font-bold mb-2">{activeJob.title}</h2>
              <p className="text-blue-600 font-semibold mb-4">{activeJob.company}</p>

              <div className="grid grid-cols-2 gap-4 mb-4 text-sm text-gray-700">
                <p><strong>Type:</strong> {activeJob.jobType}</p>
                <p><strong>Location:</strong> {activeJob.location}</p>
                <p><strong>Category:</strong> {activeJob.category}</p>
                <p><strong>Experience:</strong> {activeJob.experienceLevel}</p>
                {activeJob.salary && <p><strong>Salary:</strong> {activeJob.salary}</p>}
                <p><strong>Posted:</strong> {new Date(activeJob.createdAt).toLocaleDateString()}</p>
              </div>

              <div className="mb-4">
                <h3 className="font-semibold text-gray-800">Description</h3>
                <p className="text-gray-700 whitespace-pre-line">{activeJob.description}</p>
              </div>

              {activeJob.requirements && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">Requirements</h3>
                  <ul className="list-disc pl-5 text-gray-700">
                    {activeJob.requirements.split('\n').map((req, idx) => (
                      <li key={idx}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
