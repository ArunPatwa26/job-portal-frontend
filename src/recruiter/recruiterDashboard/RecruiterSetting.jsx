import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FiAlertTriangle, FiX, FiTrash2, FiChevronRight } from 'react-icons/fi';
import config from '../../config/config';


const RecruiterSettings = () => {
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [activeTab, setActiveTab] = useState('terms');

  const recruiterId = localStorage.getItem('jobuserId');
  const recruiterName = localStorage.getItem('jobuserName') || 'Recruiter';

  const handleDeleteAccount = async () => {
    try {
      setIsDeleting(true);
      await axios.delete(`${config.API_BASE_URL}api/users/delete/${recruiterId}`);
      
      // Clear local storage
      localStorage.removeItem('jobuserId');
      localStorage.removeItem('usertoken');
      localStorage.removeItem('jobuserRole');
      localStorage.removeItem('jobuserName');
      
      // Notify and redirect
      toast.success('Account deleted successfully');
      setTimeout(() => navigate('/auth'), 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete account');
      setIsDeleting(false);
      setShowDeleteConfirmation(false);
    }
  };

  // Terms content
  const termsContent = [
    {
      title: "1. General Terms",
      content: "By accessing and using the HireHub platform as a recruiter, you agree to comply with these terms and conditions. You are responsible for maintaining the confidentiality of your account and password."
    },
    {
      title: "2. Job Postings",
      content: "You agree to post only legitimate job opportunities that comply with all applicable laws. Misrepresentation of job opportunities is strictly prohibited."
    },
    {
      title: "3. Candidate Data",
      content: "You agree to use candidate information solely for recruitment purposes. Sharing candidate data with third parties without consent is prohibited."
    },
    {
      title: "4. Fees and Payments",
      content: "Premium account holders agree to pay all applicable fees for services. Fees are non-refundable except as required by law."
    }
  ];

  // Privacy content
  const privacyContent = [
    {
      title: "1. Information We Collect",
      content: "We collect information you provide when creating an account, posting jobs, or communicating with candidates. This may include contact information, company details, and payment information."
    },
    {
      title: "2. How We Use Information",
      content: "We use your information to provide and improve our services, communicate with you, and ensure platform security. We do not sell your personal information to third parties."
    },
    {
      title: "3. Data Security",
      content: "We implement appropriate security measures to protect your information. However, no internet transmission is completely secure."
    },
    {
      title: "4. Your Rights",
      content: "You may access, correct, or delete your personal information through your account settings. You may also request a copy of your data."
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <ToastContainer position="top-right" autoClose={3000} />
      
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow rounded-xl overflow-hidden">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-blue-50">
            <h2 className="text-2xl font-bold text-gray-800">Account Settings</h2>
            <p className="mt-1 text-sm text-gray-600">Manage your recruiter account preferences</p>
          </div>
          
          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              {[
                { id: 'terms', label: 'Terms & Conditions' },
                { id: 'privacy', label: 'Privacy Policy' },
                { id: 'account', label: 'Account' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`mr-8 py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id 
                      ? 'border-indigo-500 text-indigo-600' 
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
          
          {/* Tab Content */}
          <div className="p-6">
            {/* Terms & Conditions Tab */}
            {activeTab === 'terms' && (
              <div className="space-y-6">
                <div className="flex items-start">
                  <div className="flex-shrink-0 h-5 w-5 text-indigo-500 mt-0.5">
                    <FiChevronRight className="h-full w-full" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">Terms and Conditions</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Last updated: {new Date().toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-6 ml-7">
                  {termsContent.map((item, index) => (
                    <div key={index} className="space-y-2">
                      <h4 className="font-medium text-gray-800">{item.title}</h4>
                      <p className="text-sm text-gray-600">{item.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Privacy Policy Tab */}
            {activeTab === 'privacy' && (
              <div className="space-y-6">
                <div className="flex items-start">
                  <div className="flex-shrink-0 h-5 w-5 text-indigo-500 mt-0.5">
                    <FiChevronRight className="h-full w-full" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">Privacy Policy</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Effective date: {new Date().toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-6 ml-7">
                  {privacyContent.map((item, index) => (
                    <div key={index} className="space-y-2">
                      <h4 className="font-medium text-gray-800">{item.title}</h4>
                      <p className="text-sm text-gray-600">{item.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Account Tab */}
            {activeTab === 'account' && (
              <div className="space-y-6">
                <div className="bg-gray-50 p-5 rounded-lg">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Account Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Name</p>
                      <p className="mt-1 text-gray-800">{recruiterName}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Account Type</p>
                      <p className="mt-1 text-gray-800">Recruiter</p>
                    </div>
                  </div>
                </div>
                
                <div className="border border-red-100 bg-red-50 rounded-lg p-5">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <FiAlertTriangle className="h-5 w-5 text-red-400" />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">Danger Zone</h3>
                      <div className="mt-2 text-sm text-red-700">
                        <p>
                          Deleting your account will permanently remove all your data including job postings and candidate information.
                        </p>
                      </div>
                      <div className="mt-4">
                        <button
                          onClick={() => setShowDeleteConfirmation(true)}
                          className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        >
                          <FiTrash2 className="mr-2" />
                          Delete Account
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Delete Confirmation Modal */}
      {showDeleteConfirmation && (
        <div className="fixed z-50 inset-0 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>
            
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                    <FiAlertTriangle className="h-6 w-6 text-red-600" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      Delete account permanently?
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        This action cannot be undone. All your data will be permanently removed from our servers.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={isDeleting}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
                >
                  {isDeleting ? 'Deleting...' : 'Delete Account'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirmation(false)}
                  disabled={isDeleting}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterSettings;