import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiTrash2,
  FiAlertTriangle,
  FiShield,
  FiSliders,
} from "react-icons/fi";
import config from "../config/config";
import { updatePrivacy, updatePreferences } from "../services/userApi";

const UserSettings = () => {
  const navigate = useNavigate();
  const userId = localStorage.getItem("jobuserId");
  const [userData, setUserData] = useState(null);
  const [activeTab, setActiveTab] = useState("profile");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [privacy, setPrivacy] = useState({});
  const [prefs, setPrefs] = useState({});

  const fetchUserData = async () => {
    try {
      const { data } = await axios.get(
        `${config.API_BASE_URL}api/users/${userId}`
      );
      setUserData(data);
      setPrivacy(data.privacy || {});
      setPrefs(data.preferences || {});
    } catch (error) {
      toast.error(
        `Failed to fetch user data: ${
          error.response?.data?.message || error.message
        }`
      );
    }
  };

  useEffect(() => {
    if (userId) fetchUserData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleDeleteAccount = async () => {
    try {
      setIsDeleting(true);
      await axios.delete(`${config.API_BASE_URL}api/users/delete/${userId}`);
      localStorage.clear();
      toast.success("Account deleted successfully");
      setTimeout(() => navigate("/auth"), 1500);
    } catch (error) {
      toast.error(
        `Deletion failed: ${error.response?.data?.message || error.message}`
      );
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const savePrivacy = async (patch) => {
    const next = { ...privacy, ...patch };
    setPrivacy(next);
    try {
      await updatePrivacy(userId, patch);
      toast.success("Privacy updated");
    } catch {
      toast.error("Could not update privacy");
    }
  };

  const savePrefs = async (patch) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    try {
      await updatePreferences(userId, patch);
      toast.success("Preferences saved");
    } catch {
      toast.error("Could not save preferences");
    }
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: <FiUser /> },
    { id: "privacy", label: "Privacy", icon: <FiShield /> },
    { id: "preferences", label: "Preferences", icon: <FiSliders /> },
    { id: "security", label: "Security", icon: <FiLock /> },
    { id: "danger", label: "Danger Zone", icon: <FiAlertTriangle /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <ToastContainer position="top-right" autoClose={5000} />

      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow rounded-xl overflow-hidden">
          <div className="border-b border-gray-200 overflow-x-auto">
            <nav className="flex -mb-px min-w-max">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-2 mr-8 py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === t.id
                      ? "border-indigo-500 text-indigo-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  {t.icon}
                  {t.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === "profile" && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">
                  Profile Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name
                    </label>
                    <p className="text-gray-800">
                      {userData?.fullName || "Not set"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <p className="text-gray-800 flex items-center">
                      <FiMail className="mr-2" /> {userData?.email}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone
                    </label>
                    <p className="text-gray-800 flex items-center">
                      <FiPhone className="mr-2" />{" "}
                      {userData?.profile?.phoneno || "Not set"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Member since
                    </label>
                    <p className="text-gray-800">
                      {userData?.createdAt
                        ? new Date(userData.createdAt).toLocaleDateString()
                        : "—"}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "privacy" && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">
                  Privacy Settings
                </h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Who can view your profile?
                  </label>
                  <select
                    value={privacy.profileVisibility || "public"}
                    onChange={(e) =>
                      savePrivacy({ profileVisibility: e.target.value })
                    }
                    className="w-full max-w-sm px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="public">Anyone</option>
                    <option value="connections">Connections only</option>
                    <option value="private">Only me</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Who can message you?
                  </label>
                  <select
                    value={privacy.allowMessages || "everyone"}
                    onChange={(e) =>
                      savePrivacy({ allowMessages: e.target.value })
                    }
                    className="w-full max-w-sm px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="everyone">Everyone</option>
                    <option value="connections">Connections only</option>
                    <option value="none">No one</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={privacy.showEmail || false}
                      onChange={(e) =>
                        savePrivacy({ showEmail: e.target.checked })
                      }
                    />
                    Show email on profile
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={privacy.showPhone || false}
                      onChange={(e) =>
                        savePrivacy({ showPhone: e.target.checked })
                      }
                    />
                    Show phone number on profile
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={privacy.showResume || true}
                      onChange={(e) =>
                        savePrivacy({ showResume: e.target.checked })
                      }
                    />
                    Show resume link on profile
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={privacy.showActivity || true}
                      onChange={(e) =>
                        savePrivacy({ showActivity: e.target.checked })
                      }
                    />
                    Show my activity (posts, applications)
                  </label>
                </div>
              </div>
            )}

            {activeTab === "preferences" && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">
                  Preferences
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Theme
                    </label>
                    <select
                      value={prefs.theme || "light"}
                      onChange={(e) => savePrefs({ theme: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                      <option value="system">System</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Language
                    </label>
                    <select
                      value={prefs.language || "en"}
                      onChange={(e) => savePrefs({ language: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="en">English</option>
                      <option value="hi">हिन्दी</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-slate-900 text-sm">
                    Notifications
                  </h4>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={prefs.notifications?.email ?? true}
                      onChange={(e) =>
                        savePrefs({
                          notifications: {
                            ...prefs.notifications,
                            email: e.target.checked,
                          },
                        })
                      }
                    />
                    Email notifications
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={prefs.notifications?.push ?? true}
                      onChange={(e) =>
                        savePrefs({
                          notifications: {
                            ...prefs.notifications,
                            push: e.target.checked,
                          },
                        })
                      }
                    />
                    Push notifications
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={prefs.notifications?.jobAlerts ?? true}
                      onChange={(e) =>
                        savePrefs({
                          notifications: {
                            ...prefs.notifications,
                            jobAlerts: e.target.checked,
                          },
                        })
                      }
                    />
                    Job alerts
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={prefs.notifications?.messages ?? true}
                      onChange={(e) =>
                        savePrefs({
                          notifications: {
                            ...prefs.notifications,
                            messages: e.target.checked,
                          },
                        })
                      }
                    />
                    New message notifications
                  </label>
                </div>
              </div>
            )}

            {activeTab === "security" && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">
                  Security Settings
                </h3>
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-800 flex items-center">
                    <FiLock className="mr-2" /> Change Password
                  </h4>
                  <p className="text-sm text-blue-700 mt-1">
                    You can change your password from the security settings
                    page.
                  </p>
                  <button className="mt-3 text-sm text-blue-600 hover:text-blue-800">
                    Go to Password Settings
                  </button>
                </div>
              </div>
            )}

            {activeTab === "danger" && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">
                  Danger Zone
                </h3>
                <div className="p-4 bg-red-50 border-l-4 border-red-400 rounded-lg">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <FiAlertTriangle className="h-5 w-5 text-red-400" />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">
                        Delete Account
                      </h3>
                      <div className="mt-2 text-sm text-red-700">
                        <p>
                          This will permanently delete your account and all
                          associated data. This action cannot be undone.
                        </p>
                      </div>
                      <div className="mt-4">
                        <button
                          onClick={() => setShowDeleteConfirm(true)}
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

      {showDeleteConfirm && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 transition-opacity"
              aria-hidden="true"
            >
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <span
              className="hidden sm:inline-block sm:align-middle sm:h-screen"
              aria-hidden="true"
            >
              &#8203;
            </span>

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
                        This will remove all your data including applications
                        and saved jobs. You won't be able to recover this
                        information.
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
                  {isDeleting ? "Deleting..." : "Delete Account"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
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

export default UserSettings;