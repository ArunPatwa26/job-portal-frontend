import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FiX, 
  FiUpload, 
  FiBriefcase, 
  FiDollarSign, 
  FiMapPin, 
  FiClock, 
  FiAward, 
  FiFileText,
  FiUsers,
  FiCheckCircle
} from 'react-icons/fi';
import config from '../../config/config';

const CreateJobForm = ({ onClose, onJobCreated }) => {
  const [recruiterId, setRecruiterId] = useState('');
  const [newJob, setNewJob] = useState({
    title: '',
    company: '',
    companylogo: null,
    location: '',
    jobType: 'Full-Time',
    salaryRange: '',
    experience: '',
    vacancy: 1,
    description: '',
    requirements: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [activeField, setActiveField] = useState(null);

  useEffect(() => {
    const id = localStorage.getItem('jobuserId');
    if (!id) {
      setError("Recruiter session expired. Please login again.");
      return;
    }
    setRecruiterId(id);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewJob(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type and size
      if (!file.type.match('image.*')) {
        setError('Please select an image file (JPEG, PNG)');
        return;
      }
      if (file.size > 2 * 1024 * 1024) { // 2MB
        setError('Image size should be less than 2MB');
        return;
      }

      setNewJob(prev => ({
        ...prev,
        companylogo: file
      }));
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);
      setError(null);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setError(null);

    // Basic validation
    if (!newJob.title || !newJob.company || !newJob.location) {
      setError('Please fill all required fields');
      return;
    }

    if (!recruiterId) {
      setError("Recruiter session expired. Please login again.");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      
      // Append job fields
      Object.entries(newJob).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          formData.append(key, value);
        }
      });

      formData.append('postedBy', recruiterId);

      const response = await axios.post(
        `${config.API_BASE_URL}api/job/jobs/${recruiterId}`, 
        formData, 
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      setLoading(false);
      setSuccess('Job created successfully!');
      
      // Reset form after 1.5 seconds
      setTimeout(() => {
        setNewJob({
          title: '',
          company: '',
          companylogo: null,
          location: '',
          jobType: 'Full-Time',
          salaryRange: '',
          experience: '',
          vacancy: 1,
          description: '',
          requirements: ''
        });
        setPreviewImage(null);
        setSuccess(null);
        onJobCreated();
        onClose();
      }, 1500);

    } catch (err) {
      console.error('Create job error:', err);
      setError(err.response?.data?.message || 'Failed to create job. Please try again.');
      setLoading(false);
    }
  };

  const handleRemoveImage = () => {
    setNewJob(prev => ({ ...prev, companylogo: null }));
    setPreviewImage(null);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div 
        className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()} // Prevent click-through to backdrop
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center z-10">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <FiBriefcase className="mr-2 text-indigo-600" />
            {success ? 'Job Created Successfully!' : 'Create New Job Posting'}
          </h2>
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100 transition-colors"
            disabled={loading}
          >
            <FiX className="h-6 w-6 text-gray-500" />
          </button>
        </div>

        {/* Form Content */}
        <div className="p-6">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded flex items-start">
              <div className="flex-shrink-0 mt-0.5">
                <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 rounded flex items-center">
              <FiCheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
              <p className="ml-3 text-sm text-green-700">{success}</p>
            </div>
          )}

          {!success && (
            <form onSubmit={handleCreateJob}>
              <div className="space-y-6">
                {/* Job Title */}
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                    Job Title <span className="text-red-500">*</span>
                  </label>
                  <div className={`relative rounded-md shadow-sm ${activeField === 'title' ? 'ring-2 ring-indigo-500' : ''}`}>
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiBriefcase className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="title"
                      id="title"
                      value={newJob.title}
                      onChange={handleInputChange}
                      onFocus={() => setActiveField('title')}
                      onBlur={() => setActiveField(null)}
                      required
                      className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 pr-3 py-3 border-gray-300 rounded-md"
                      placeholder="e.g. Senior Frontend Developer"
                    />
                  </div>
                </div>

                {/* Company & Location */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1">
                      Company Name <span className="text-red-500">*</span>
                    </label>
                    <div className={`relative rounded-md shadow-sm ${activeField === 'company' ? 'ring-2 ring-indigo-500' : ''}`}>
                      <input
                        type="text"
                        name="company"
                        id="company"
                        value={newJob.company}
                        onChange={handleInputChange}
                        onFocus={() => setActiveField('company')}
                        onBlur={() => setActiveField(null)}
                        required
                        className="focus:ring-indigo-500 focus:border-indigo-500 block w-full px-3 py-3 border-gray-300 rounded-md"
                        placeholder="Your company name"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                      Location <span className="text-red-500">*</span>
                    </label>
                    <div className={`relative rounded-md shadow-sm ${activeField === 'location' ? 'ring-2 ring-indigo-500' : ''}`}>
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FiMapPin className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="location"
                        id="location"
                        value={newJob.location}
                        onChange={handleInputChange}
                        onFocus={() => setActiveField('location')}
                        onBlur={() => setActiveField(null)}
                        required
                        className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 pr-3 py-3 border-gray-300 rounded-md"
                        placeholder="e.g. Remote, New York, etc."
                      />
                    </div>
                  </div>
                </div>

                {/* Job Type & Salary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="jobType" className="block text-sm font-medium text-gray-700 mb-1">
                      Job Type
                    </label>
                    <div className={`relative rounded-md shadow-sm ${activeField === 'jobType' ? 'ring-2 ring-indigo-500' : ''}`}>
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FiClock className="h-5 w-5 text-gray-400" />
                      </div>
                      <select
                        name="jobType"
                        value={newJob.jobType}
                        onChange={handleInputChange}
                        onFocus={() => setActiveField('jobType')}
                        onBlur={() => setActiveField(null)}
                        className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 pr-3 py-3 border-gray-300 rounded-md appearance-none"
                      >
                        <option>Full-Time</option>
                        <option>Part-Time</option>
                        <option>Internship</option>
                        <option>Contract</option>
                        <option>Freelance</option>
                        <option>Remote</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="salaryRange" className="block text-sm font-medium text-gray-700 mb-1">
                      Salary Range
                    </label>
                    <div className={`relative rounded-md shadow-sm ${activeField === 'salaryRange' ? 'ring-2 ring-indigo-500' : ''}`}>
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FiDollarSign className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="salaryRange"
                        id="salaryRange"
                        value={newJob.salaryRange}
                        onChange={handleInputChange}
                        onFocus={() => setActiveField('salaryRange')}
                        onBlur={() => setActiveField(null)}
                        className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 pr-3 py-3 border-gray-300 rounded-md"
                        placeholder="e.g. $80,000 - $100,000"
                      />
                    </div>
                  </div>
                </div>

                {/* Experience & Vacancy */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="experience" className="block text-sm font-medium text-gray-700 mb-1">
                      Experience Required
                    </label>
                    <div className={`relative rounded-md shadow-sm ${activeField === 'experience' ? 'ring-2 ring-indigo-500' : ''}`}>
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FiAward className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="experience"
                        id="experience"
                        value={newJob.experience}
                        onChange={handleInputChange}
                        onFocus={() => setActiveField('experience')}
                        onBlur={() => setActiveField(null)}
                        className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 pr-3 py-3 border-gray-300 rounded-md"
                        placeholder="e.g. 3+ years"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="vacancy" className="block text-sm font-medium text-gray-700 mb-1">
                      Vacancy
                    </label>
                    <div className={`relative rounded-md shadow-sm ${activeField === 'vacancy' ? 'ring-2 ring-indigo-500' : ''}`}>
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FiUsers className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="number"
                        name="vacancy"
                        id="vacancy"
                        min="1"
                        value={newJob.vacancy}
                        onChange={handleInputChange}
                        onFocus={() => setActiveField('vacancy')}
                        onBlur={() => setActiveField(null)}
                        className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 pr-3 py-3 border-gray-300 rounded-md"
                      />
                    </div>
                  </div>
                </div>

                {/* Company Logo Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Company Logo
                  </label>
                  <div className="mt-1 flex items-center">
                    <label className="group relative cursor-pointer">
                      <div className={`flex items-center justify-center w-24 h-24 rounded-lg border-2 border-dashed ${previewImage ? 'border-transparent' : 'border-gray-300'} group-hover:border-indigo-500 transition-colors overflow-hidden`}>
                        {previewImage ? (
                          <div className="relative">
                            <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={handleRemoveImage}
                              className="absolute top-1 right-1 bg-black bg-opacity-50 rounded-full p-1 hover:bg-opacity-70 transition-colors"
                            >
                              <FiX className="h-4 w-4 text-white" />
                            </button>
                          </div>
                        ) : (
                          <div className="text-center p-4">
                            <FiUpload className="mx-auto h-6 w-6 text-gray-400 group-hover:text-indigo-500" />
                            <span className="mt-2 block text-xs text-gray-500 group-hover:text-indigo-500">Upload logo</span>
                          </div>
                        )}
                      </div>
                      <input
                        type="file"
                        name="companylogo"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                    <div className="ml-4 text-sm text-gray-500">
                      {previewImage ? (
                        <p>Click to change logo</p>
                      ) : (
                        <p>PNG, JPG up to 2MB</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Job Description */}
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                    Job Description
                  </label>
                  <div className={`relative rounded-md shadow-sm ${activeField === 'description' ? 'ring-2 ring-indigo-500' : ''}`}>
                    <div className="absolute inset-y-0 left-0 pl-3 pt-3 flex items-start pointer-events-none">
                      <FiFileText className="h-5 w-5 text-gray-400" />
                    </div>
                    <textarea
                      name="description"
                      id="description"
                      rows={5}
                      value={newJob.description}
                      onChange={handleInputChange}
                      onFocus={() => setActiveField('description')}
                      onBlur={() => setActiveField(null)}
                      className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 pr-3 py-3 border-gray-300 rounded-md"
                      placeholder="Detailed job description..."
                    ></textarea>
                  </div>
                </div>

                {/* Requirements */}
                <div>
                  <label htmlFor="requirements" className="block text-sm font-medium text-gray-700 mb-1">
                    Requirements
                  </label>
                  <div className={`relative rounded-md shadow-sm ${activeField === 'requirements' ? 'ring-2 ring-indigo-500' : ''}`}>
                    <textarea
                      name="requirements"
                      id="requirements"
                      rows={5}
                      value={newJob.requirements}
                      onChange={handleInputChange}
                      onFocus={() => setActiveField('requirements')}
                      onBlur={() => setActiveField(null)}
                      className="focus:ring-indigo-500 focus:border-indigo-500 block w-full px-3 py-3 border-gray-300 rounded-md"
                      placeholder="List the requirements (one per line)..."
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="mt-8 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={loading}
                  className="px-6 py-3 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 disabled:cursor-not-allowed flex items-center"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating...
                    </>
                  ) : 'Create Job Posting'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateJobForm;