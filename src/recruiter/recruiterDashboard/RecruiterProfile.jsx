import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiEdit, FiPhone, FiMapPin, FiSave, FiX } from 'react-icons/fi';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import config from '../../config/config';


const RecruiterProfile = () => {
  const userId = localStorage.getItem('jobuserId');
  const [userData, setUserData] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    location: '',
    phoneno: '',
    bio: '',
  });
  const [profileImage, setProfileImage] = useState(null);
  const [previewImage, setPreviewImage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchRecruiterData = async () => {
    try {
      setIsLoading(true);
      const { data } = await axios.get(`${config.API_BASE_URL}api/users/${userId}`);
      setUserData(data);
      
      setFormData({
        fullName: data.fullName || '',
        email: data.email || '',
        location: data.profile?.location || '',
        phoneno: data.profile?.phoneno || '',
        bio: data.profile?.bio || '',
      });
      
      setPreviewImage(data.profilePicture || '');
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error(`Failed to fetch profile: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (userId) fetchRecruiterData();
  }, [userId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsUpdating(true);
      
      // First update profile data
      const updateResponse = await axios.put(
        `${config.API_BASE_URL}api/users/fill-profile/${userId}`,
        {
          fullName: formData.fullName,
          profile: {
            location: formData.location,
            phoneno: formData.phoneno,
            bio: formData.bio,
          }
        },
        {
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      // Then upload profile picture if changed
      if (profileImage) {
        const formData = new FormData();
        formData.append('profilePicture', profileImage);
        
        await axios.post(
          `${config.API_BASE_URL}api/users/upload/profile-picture/${userId}`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            }
          }
        );
      }

      toast.success('Profile updated successfully!');
      setIsEditing(false);
      fetchRecruiterData(); // Refresh data
    } catch (error) {
      console.error('Update error:', error);
      toast.error(`Update failed: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsUpdating(false);
    }
  };

  const resetForm = () => {
    setIsEditing(false);
    setProfileImage(null);
    fetchRecruiterData();
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <ToastContainer position="top-right" autoClose={3000} />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-4xl mx-auto"
      >
        <div className="bg-white shadow-xl rounded-2xl overflow-hidden">
          <div className="p-6 sm:p-8">
            {/* Header */}
            <div className="flex justify-between items-start mb-8">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Recruiter Profile</h1>
                <p className="text-gray-600 mt-1">
                  {isEditing ? 'Edit your profile information' : 'View your profile details'}
                </p>
              </div>
              
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <FiEdit size={16} /> Edit Profile
                </button>
              ) : (
                <button
                  onClick={resetForm}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  <FiX size={16} /> Cancel
                </button>
              )}
            </div>

            {/* Profile Form */}
            <form onSubmit={handleSubmit}>
              <div className="flex flex-col md:flex-row gap-8">
                {/* Profile Picture */}
                <div className="flex-shrink-0">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gray-200">
                      {previewImage ? (
                        <img 
                          src={previewImage} 
                          alt="Profile" 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <FiUser size={48} />
                        </div>
                      )}
                    </div>
                    
                    {isEditing && (
                      <label className="absolute bottom-0 right-0 bg-blue-600 p-2 rounded-full cursor-pointer shadow-md hover:bg-blue-700 transition-colors">
                        <FiEdit className="text-white" size={16} />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageChange}
                        />
                      </label>
                    )}
                  </div>
                </div>

                {/* Profile Details */}
                <div className="flex-1 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Full Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Full Name
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                          required
                        />
                      ) : (
                        <p className="text-gray-800">{formData.fullName || 'Not provided'}</p>
                      )}
                    </div>

                    {/* Email (readonly) */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <p className="text-gray-800 flex items-center">
                        <FiMail className="mr-2" /> {formData.email}
                      </p>
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Phone Number
                      </label>
                      {isEditing ? (
                        <input
                          type="tel"
                          name="phoneno"
                          value={formData.phoneno}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        />
                      ) : (
                        <p className="text-gray-800 flex items-center">
                          <FiPhone className="mr-2" /> {formData.phoneno || 'Not provided'}
                        </p>
                      )}
                    </div>

                    {/* Location */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Location
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          name="location"
                          value={formData.location}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        />
                      ) : (
                        <p className="text-gray-800 flex items-center">
                          <FiMapPin className="mr-2" /> {formData.location || 'Not specified'}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Bio */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      About You
                    </label>
                    {isEditing ? (
                      <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        rows="4"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Tell us about your recruitment experience..."
                      />
                    ) : (
                      <p className="text-gray-800">
                        {formData.bio || 'No bio provided'}
                      </p>
                    )}
                  </div>

                  {/* Save Button */}
                  {isEditing && (
                    <div className="pt-4 flex justify-end">
                      <button
                        type="submit"
                        disabled={isUpdating}
                        className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                      >
                        <FiSave size={16} />
                        {isUpdating ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default RecruiterProfile;