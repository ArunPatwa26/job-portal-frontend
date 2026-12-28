import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { FiUpload, FiSave, FiUser, FiFileText, FiBriefcase, FiAward, FiMail, FiEdit, FiExternalLink, FiPhone, FiMapPin } from 'react-icons/fi';
import config from '../config/config';

export default function UserProfile() {
  const userId = localStorage.getItem('jobuserId');
  const [userData, setUserData] = useState(null);
  const [formData, setFormData] = useState({
    bio: '',
    experience: '',
    jobType: '',
    skills: '',
    location: '',
    phoneno: ''
  });
  const [profileImage, setProfileImage] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadProgress, setUploadProgress] = useState({ image: 0, resume: 0 });
  const [isEditing, setIsEditing] = useState(false);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        when: "beforeChildren"
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100
      }
    }
  };

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      if (userId) {
        setIsLoading(true);
        try {
          const response = await axios.get(`${config.API_BASE_URL}api/users/${userId}`);
          const data = response.data;
          setUserData(data);
          const profile = data?.profile || {};
          setFormData({
            bio: profile.bio || '',
            experience: profile.experience || '',
            jobType: profile.jobType || '',
            skills: (profile.skills || []).join(', '),
            location: profile.location || '',
            phoneno: profile.phoneno || ''
          });
        } catch (err) {
          console.error('Failed to fetch user profile:', err);
        } finally {
          setIsLoading(false);
        }
      }
    };
    fetchUserData();
  }, [userId]);

  const handleInputChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleProfileUpdate = async () => {
    try {
      const payload = {
        bio: formData.bio,
        experience: formData.experience,
        jobType: formData.jobType,
        skills: formData.skills.split(',').map(skill => skill.trim()),
        location: formData.location,
        phoneno: formData.phoneno
      };

      // Update profile data
      await axios.put(`${config.API_BASE_URL}api/users/fill-profile/${userId}`, payload);
      
      // Upload profile image if selected
      if (profileImage) {
        await handleImageUpload();
      }
      
      // Upload resume if selected
      if (resumeFile) {
        await handleResumeUpload();
      }

      showToast('Profile updated successfully!', 'success');
      setIsEditing(false);
      
      // Refresh user data
      const response = await axios.get(`${config.API_BASE_URL}api/users/${userId}`);
      setUserData(response.data);
    } catch (error) {
      console.error('Update error:', error);
      showToast('Failed to update profile', 'error');
    }
  };

  const handleImageUpload = async () => {
    if (!profileImage) return;

    try {
      const form = new FormData();
      form.append('profilePicture', profileImage);

      await axios.post(
        `${config.API_BASE_URL}api/users/upload/profile-picture/${userId}`,
        form,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: progressEvent => {
            const progress = Math.round((progressEvent.loaded / progressEvent.total) * 100);
            setUploadProgress(prev => ({ ...prev, image: progress }));
          }
        }
      );

      showToast('Profile picture uploaded successfully!', 'success');
      setUploadProgress(prev => ({ ...prev, image: 0 }));
      setProfileImage(null);
    } catch (error) {
      console.error('Image upload error:', error);
      showToast('Failed to upload image', 'error');
      setUploadProgress(prev => ({ ...prev, image: 0 }));
    }
  };

  const handleResumeUpload = async () => {
    if (!resumeFile) return;

    try {
      const form = new FormData();
      form.append('resume', resumeFile);

      await axios.post(
        `${config.API_BASE_URL}api/users/upload/resume/${userId}`,
        form,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent) => {
            const progress = Math.round((progressEvent.loaded / progressEvent.total) * 100);
            setUploadProgress(prev => ({ ...prev, resume: progress }));
          }
        }
      );

      showToast('Resume uploaded successfully!', 'success');
      setUploadProgress(prev => ({ ...prev, resume: 0 }));
      setResumeFile(null);
    } catch (error) {
      console.error('Resume upload error:', error);
      showToast('Failed to upload resume', 'error');
      setUploadProgress(prev => ({ ...prev, resume: 0 }));
    }
  };

  const showToast = (message, type) => {
    alert(`${type.toUpperCase()}: ${message}`);
  };

  if (isLoading) return (
    <div className="flex justify-center items-center h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>
  );

  if (!userData) return <div className="text-center mt-10">Failed to load profile data</div>;

  const { fullName, email, role, profile, profilePicture } = userData;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8"
    >
      {/* Header Section */}
      <motion.div variants={itemVariants} className="mb-10">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="p-8 flex flex-col md:flex-row items-start">
            <div className="relative group mb-6 md:mb-0 md:mr-8">
              <div className="relative">
                <img
                  src={profileImage ? URL.createObjectURL(profileImage) : 
                       profilePicture || 'https://via.placeholder.com/150'}
                  alt="Profile"
                  className="w-40 h-40 rounded-full object-cover border-4 border-white shadow-lg transition-transform duration-300 group-hover:scale-105"
                />
                {isEditing && (
                  <div className="absolute bottom-0 right-0 bg-blue-600 rounded-full p-2 shadow-md cursor-pointer hover:bg-blue-700 transition-colors">
                    <label htmlFor="profileImageUpload">
                      <FiEdit className="text-white text-lg cursor-pointer" />
                    </label>
                    <input
                      id="profileImageUpload"
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={e => setProfileImage(e.target.files[0])}
                    />
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-3xl font-bold text-gray-800">{fullName}</h1>
                  <div className="flex items-center mt-2 text-gray-600">
                    <FiMail className="mr-2" />
                    <span>{email}</span>
                  </div>
                  <div className="flex items-center mt-2 text-gray-600">
                    <FiUser className="mr-2" />
                    <span className="capitalize">{role}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setIsEditing(!isEditing)}
                  className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  <FiEdit className="mr-2" />
                  {isEditing ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>
              
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <div className="bg-blue-100 p-3 rounded-full mr-4">
                      <FiBriefcase className="text-blue-600 text-xl" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Experience</p>
                      <p className="font-semibold text-gray-800">
                        {profile?.experience || 'Not specified'}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-indigo-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <div className="bg-indigo-100 p-3 rounded-full mr-4">
                      <FiAward className="text-indigo-600 text-xl" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Job Type</p>
                      <p className="font-semibold text-gray-800">
                        {profile?.jobType || 'Not specified'}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <div className="bg-purple-100 p-3 rounded-full mr-4">
                      <FiFileText className="text-purple-600 text-xl" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Resume</p>
                      <p className="font-semibold text-gray-800">
                        {profile?.resumeLink ? (
                          <a 
                            href={`http://localhost:3000/resumes/${profile.resumeLink}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center text-purple-600 hover:text-purple-800"
                          >
                            View Resume <FiExternalLink className="ml-1" />
                          </a>
                        ) : 'Not uploaded'}
                      </p>
                    </div>
                  </div>
                </div>

                {profile?.location && (
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="flex items-center">
                      <div className="bg-green-100 p-3 rounded-full mr-4">
                        <FiMapPin className="text-green-600 text-xl" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Location</p>
                        <p className="font-semibold text-gray-800">
                          {profile.location}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {profile?.phoneno && (
                  <div className="bg-yellow-50 p-4 rounded-lg">
                    <div className="flex items-center">
                      <div className="bg-yellow-100 p-3 rounded-full mr-4">
                        <FiPhone className="text-yellow-600 text-xl" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="font-semibold text-gray-800">
                          {profile.phoneno}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Profile Picture and Resume Upload */}
        {isEditing && (
          <div className="space-y-6">
            {/* Profile Picture Upload */}
            {profileImage && (
              <motion.div 
                variants={itemVariants}
                className="bg-white rounded-2xl shadow-md overflow-hidden"
              >
                <div className="p-6">
                  <h2 className="text-xl font-semibold text-gray-800 flex items-center mb-4">
                    <div className="bg-blue-100 p-2 rounded-full mr-3">
                      <FiUser className="text-blue-600" />
                    </div>
                    Upload New Photo
                  </h2>
                  
                  <div className="flex flex-col items-center">
                    <div className="relative mb-4">
                      <img
                        src={URL.createObjectURL(profileImage)}
                        alt="Profile preview"
                        className="w-32 h-32 rounded-full object-cover border-4 border-gray-100 shadow-md"
                      />
                    </div>
                    
                    <div className="w-full space-y-2">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleImageUpload}
                        disabled={uploadProgress.image > 0}
                        className="w-full py-2 bg-blue-600 text-white rounded-lg disabled:bg-blue-400 transition-colors"
                      >
                        {uploadProgress.image > 0 ? `Uploading... ${uploadProgress.image}%` : 'Save Photo'}
                      </motion.button>
                      <button
                        onClick={() => setProfileImage(null)}
                        className="w-full py-2 text-gray-600 hover:text-gray-800 text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Resume Upload */}
            <motion.div 
              variants={itemVariants}
              className="bg-white rounded-2xl shadow-md overflow-hidden"
            >
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center mb-4">
                  <div className="bg-purple-100 p-2 rounded-full mr-3">
                    <FiFileText className="text-purple-600" />
                  </div>
                  {resumeFile ? 'Upload New Resume' : 'Update Resume'}
                </h2>
                
                <div className="space-y-4">
                  <label className="w-full cursor-pointer">
                    <div className="px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 transition flex items-center justify-center">
                      <FiUpload className="text-gray-400 mr-2" />
                      <span className="text-sm text-gray-600">
                        {resumeFile ? resumeFile.name : 'Choose new resume'}
                      </span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept=".pdf,.doc,.docx"
                        onChange={e => setResumeFile(e.target.files[0])} 
                      />
                    </div>
                  </label>
                  
                  {resumeFile && (
                    <div className="space-y-2">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleResumeUpload}
                        disabled={uploadProgress.resume > 0}
                        className="w-full py-2 bg-purple-600 text-white rounded-lg disabled:bg-purple-400 transition-colors"
                      >
                        {uploadProgress.resume > 0 ? `Uploading... ${uploadProgress.resume}%` : 'Upload Resume'}
                      </motion.button>
                      <button
                        onClick={() => setResumeFile(null)}
                        className="w-full py-2 text-gray-600 hover:text-gray-800 text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                  
                  {profile?.resumeLink && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <a
                        href={`http://localhost:3000/resumes/${profile.resumeLink}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center w-full py-2 px-4 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                      >
                        <FiExternalLink className="mr-2" />
                        View Current Resume
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Right Column - Profile Information */}
        <motion.div 
          variants={itemVariants}
          className={`bg-white rounded-2xl shadow-md overflow-hidden ${isEditing ? 'lg:col-span-2' : 'lg:col-span-3'}`}
        >
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center mb-6">
              <div className="bg-indigo-100 p-2 rounded-full mr-3">
                <FiUser className="text-indigo-600" />
              </div>
              Profile Information
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                {isEditing ? (
                  <textarea
                    name="bio"
                    placeholder="Tell us about yourself, your professional background, and what you're looking for..."
                    value={formData.bio}
                    onChange={handleInputChange}
                    rows="4"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  />
                ) : (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-700">{formData.bio || 'No bio provided'}</p>
                  </div>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Experience</label>
                  {isEditing ? (
                    <select
                      name="experience"
                      value={formData.experience}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    >
                      <option value="">Select experience level</option>
                      <option value="Entry Level">Entry Level (0-2 years)</option>
                      <option value="Mid Level">Mid Level (3-5 years)</option>
                      <option value="Senior Level">Senior Level (5+ years)</option>
                      <option value="Executive">Executive</option>
                    </select>
                  ) : (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-gray-700">{formData.experience || 'Not specified'}</p>
                    </div>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
                  {isEditing ? (
                    <select
                      name="jobType"
                      value={formData.jobType}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    >
                      <option value="">Select job type</option>
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Freelance">Freelance</option>
                      <option value="Internship">Internship</option>
                    </select>
                  ) : (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-gray-700">{formData.jobType || 'Not specified'}</p>
                    </div>
                  )}
                </div>

                {isEditing && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                      <input
                        name="location"
                        placeholder="Your city or country"
                        value={formData.location}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                      <input
                        name="phoneno"
                        placeholder="Your contact number"
                        value={formData.phoneno}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      />
                    </div>
                  </>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Skills</label>
                {isEditing ? (
                  <>
                    <input
                      name="skills"
                      placeholder="Comma separated list (e.g., JavaScript, React, Node.js)"
                      value={formData.skills}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    />
                    <p className="text-xs text-gray-500 mt-1">Separate skills with commas</p>
                  </>
                ) : (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    {formData.skills ? (
                      <div className="flex flex-wrap gap-2">
                        {formData.skills.split(',').map((skill, index) => (
                          <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                            {skill.trim()}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-700">No skills listed</p>
                    )}
                  </div>
                )}
              </div>
              
              {isEditing && (
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      // Reset form to original values
                      const profile = userData?.profile || {};
                      setFormData({
                        bio: profile.bio || '',
                        experience: profile.experience || '',
                        jobType: profile.jobType || '',
                        skills: (profile.skills || []).join(', '),
                        location: profile.location || '',
                        phoneno: profile.phoneno || ''
                      });
                      setProfileImage(null);
                      setResumeFile(null);
                    }}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleProfileUpdate}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                  >
                    <FiSave className="mr-2" />
                    Save Changes
                  </motion.button>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}