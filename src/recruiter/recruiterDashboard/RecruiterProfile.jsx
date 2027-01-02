import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  FiUser,
  FiMail,
  FiEdit,
  FiPhone,
  FiMapPin,
  FiSave,
  FiX,
  FiUsers,
  FiUserPlus,
  FiUserCheck,
  FiCheck,
  FiMessageCircle,
} from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../../config/config";
import {
  respondConnectionRequest,
  removeConnection,
  toggleFollow,
} from "../../services/userApi";

const extractArray = (payload, key) => {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload[key])) return payload[key];
  return [];
};

export default function RecruiterProfile() {
  const userId = localStorage.getItem("jobuserId");

  const [userData, setUserData] = useState(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    location: "",
    phoneno: "",
    bio: "",
    headline: "",
  });
  const [profileImage, setProfileImage] = useState(null);
  const [previewImage, setPreviewImage] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const [networkTab, setNetworkTab] = useState("requests");
  const [busyId, setBusyId] = useState(null);

  /* ── Fetch ───────────────────────────────────────────── */
  const fetchRecruiterData = useCallback(async () => {
    if (!userId) return;
    try {
      setIsLoading(true);
      const { data } = await axios.get(
        `${config.API_BASE_URL}api/users/${userId}`
      );
      setUserData(data);
      setFormData({
        fullName: data.fullName || "",
        email: data.email || "",
        location: data.profile?.location || "",
        phoneno: data.profile?.phoneno || "",
        bio: data.profile?.bio || "",
        headline: data.headline || "",
      });
      setPreviewImage(data.profilePicture || "");
    } catch (error) {
      console.error("Fetch error:", error);
      toast.error(
        `Failed to fetch profile: ${
          error.response?.data?.message || error.message
        }`
      );
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchRecruiterData();
  }, [fetchRecruiterData]);

  /* ── Form handlers ───────────────────────────────────── */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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

      await axios.put(
        `${config.API_BASE_URL}api/users/fill-profile/${userId}`,
        {
          bio: formData.bio,
          location: formData.location,
          phoneno: formData.phoneno,
          headline: formData.headline,
        }
      );

      if (profileImage) {
        const fd = new FormData();
        fd.append("profilePicture", profileImage);
        await axios.post(
          `${config.API_BASE_URL}api/users/upload/profile-picture/${userId}`,
          fd,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
      }

      toast.success("Profile updated");
      setIsEditing(false);
      setProfileImage(null);
      fetchRecruiterData();
    } catch (error) {
      console.error("Update error:", error);
      toast.error(
        `Update failed: ${error.response?.data?.message || error.message}`
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const resetForm = () => {
    setIsEditing(false);
    setProfileImage(null);
    fetchRecruiterData();
  };

  /* ── Network helpers ─────────────────────────────────── */
  const pendingIncoming = extractArray(
    userData?.connectionRequests,
    "connectionRequests"
  ).filter((r) => r.status === "pending");

  const connections = extractArray(userData?.connections, "connections");
  const followers = extractArray(userData?.followers, "followers");
  const following = extractArray(userData?.following, "following");

  const handleAccept = async (requestId) => {
    setBusyId(requestId);
    try {
      await respondConnectionRequest(userId, requestId, "accept");
      toast.success("Connection accepted");
      await fetchRecruiterData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not accept");
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (requestId) => {
    setBusyId(requestId);
    try {
      await respondConnectionRequest(userId, requestId, "reject");
      toast.success("Request rejected");
      await fetchRecruiterData();
    } catch (err) {
      toast.error("Could not reject");
    } finally {
      setBusyId(null);
    }
  };

  const handleUnfollow = async (targetId) => {
    setBusyId(targetId);
    try {
      await toggleFollow(userId, targetId);
      toast.success("Unfollowed");
      await fetchRecruiterData();
    } catch {
      toast.error("Could not unfollow");
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveConnection = async (targetId) => {
    if (!window.confirm("Remove this connection?")) return;
    setBusyId(targetId);
    try {
      await removeConnection(userId, targetId);
      toast.success("Connection removed");
      await fetchRecruiterData();
    } catch {
      toast.error("Could not remove");
    } finally {
      setBusyId(null);
    }
  };

  /* ── Loading ─────────────────────────────────────────── */
  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-slate-50">
        <div className="h-10 w-10 rounded-full border-[3px] border-slate-200 border-t-blue-600 animate-spin" />
      </div>
    );
  }

  const networkTabs = [
    {
      id: "requests",
      label: "Requests",
      count: pendingIncoming.length,
    },
    {
      id: "connections",
      label: "Connections",
      count: connections.length,
    },
    {
      id: "followers",
      label: "Followers",
      count: followers.length,
    },
    {
      id: "following",
      label: "Following",
      count: following.length,
    },
  ];

  const renderNetworkList = () => {
    if (networkTab === "requests") {
      if (pendingIncoming.length === 0)
        return <NetworkEmpty message="No pending requests" />;
      return (
        <ul className="divide-y divide-slate-100">
          {pendingIncoming.map((r) => {
            const u = r.from || {};
            return (
              <li
                key={r._id}
                className="py-3 flex items-center gap-3 hover:bg-slate-50/60 px-1 rounded-lg"
              >
                <Avatar user={u} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {u.fullName || "Unknown"}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {u.headline || u.email || ""}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => handleReject(r._id)}
                    disabled={busyId === r._id}
                    className="h-8 px-2.5 rounded-lg border border-slate-200 text-slate-700 text-xs font-medium hover:bg-slate-50 disabled:opacity-50 inline-flex items-center gap-1"
                  >
                    <FiX className="h-3 w-3" /> Ignore
                  </button>
                  <button
                    onClick={() => handleAccept(r._id)}
                    disabled={busyId === r._id}
                    className="h-8 px-2.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 disabled:opacity-50 inline-flex items-center gap-1"
                  >
                    <FiCheck className="h-3 w-3" /> Accept
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      );
    }

    if (networkTab === "connections") {
      if (connections.length === 0)
        return <NetworkEmpty message="No connections yet" />;
      return (
        <ul className="divide-y divide-slate-100">
          {connections.map((u) => (
            <li
              key={u._id || u}
              className="py-3 flex items-center gap-3 hover:bg-slate-50/60 px-1 rounded-lg"
            >
              <Avatar user={u} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {u.fullName || "Unknown"}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {u.headline || u.email || ""}
                </p>
              </div>
              <button
                onClick={() => handleRemoveConnection(u._id)}
                disabled={busyId === u._id}
                className="h-8 px-2.5 rounded-lg border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 disabled:opacity-50"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      );
    }

    if (networkTab === "followers") {
      if (followers.length === 0)
        return <NetworkEmpty message="No followers yet" />;
      return (
        <ul className="divide-y divide-slate-100">
          {followers.map((u) => (
            <li
              key={u._id || u}
              className="py-3 flex items-center gap-3 hover:bg-slate-50/60 px-1 rounded-lg"
            >
              <Avatar user={u} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {u.fullName || "Unknown"}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {u.headline || u.email || ""}
                </p>
              </div>
              <button
                onClick={() => handleUnfollow(u._id)}
                disabled={busyId === u._id}
                className="h-8 px-2.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-medium hover:bg-slate-50"
              >
                Unfollow
              </button>
            </li>
          ))}
        </ul>
      );
    }

    if (networkTab === "following") {
      if (following.length === 0)
        return <NetworkEmpty message="Not following anyone" />;
      return (
        <ul className="divide-y divide-slate-100">
          {following.map((u) => (
            <li
              key={u._id || u}
              className="py-3 flex items-center gap-3 hover:bg-slate-50/60 px-1 rounded-lg"
            >
              <Avatar user={u} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {u.fullName || "Unknown"}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {u.headline || u.email || ""}
                </p>
              </div>
              <button
                onClick={() => handleUnfollow(u._id)}
                disabled={busyId === u._id}
                className="h-8 px-2.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-medium hover:bg-slate-50"
              >
                Unfollow
              </button>
            </li>
          ))}
        </ul>
      );
    }

    return null;
  };

  /* ── Render ──────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4 sm:px-6 lg:px-8">
      <ToastContainer position="top-right" autoClose={3000} />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="max-w-4xl mx-auto space-y-5"
      >
        {/* Profile card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-blue-600 to-indigo-600" />
          <div className="p-6 sm:p-8 -mt-14">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-end gap-4 min-w-0">
                <div className="relative group flex-shrink-0">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden ring-4 ring-white shadow-lg bg-slate-100">
                    {previewImage ? (
                      <img
                        src={previewImage}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <FiUser size={40} />
                      </div>
                    )}
                  </div>
                  {isEditing && (
                    <label className="absolute bottom-0 right-0 bg-blue-600 p-1.5 rounded-full cursor-pointer shadow-md hover:bg-blue-700">
                      <FiEdit className="text-white" size={14} />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageChange}
                      />
                    </label>
                  )}
                </div>
                <div className="min-w-0 pb-1">
                  <h1 className="text-xl font-semibold tracking-tight text-slate-900 truncate">
                    {formData.fullName || "Recruiter"}
                  </h1>
                  <p className="text-sm text-slate-500 truncate">
                    {formData.headline || "Recruiter"}
                  </p>
                </div>
              </div>

              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 self-end"
                >
                  <FiEdit size={14} /> Edit
                </button>
              ) : (
                <button
                  onClick={resetForm}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium hover:bg-slate-200 self-end"
                >
                  <FiX size={14} /> Cancel
                </button>
              )}
            </div>

            {/* Quick stats under name */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <MiniStat
                icon={<FiUsers />}
                label="Connections"
                value={connections.length}
              />
              <MiniStat
                icon={<FiUserPlus />}
                label="Followers"
                value={followers.length}
              />
              <MiniStat
                icon={<FiUserCheck />}
                label="Following"
                value={following.length}
              />
              <MiniStat
                icon={<FiCheck />}
                label="Requests"
                value={pendingIncoming.length}
                highlight={pendingIncoming.length > 0}
              />
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field
                  label="Full name"
                  icon={<FiUser />}
                  readOnly
                  value={formData.fullName}
                />
                <Field
                  label="Email"
                  icon={<FiMail />}
                  readOnly
                  value={formData.email}
                />
                <Field
                  label="Phone"
                  icon={<FiPhone />}
                  value={formData.phoneno}
                  onChange={handleInputChange}
                  name="phoneno"
                  isEditing={isEditing}
                  placeholder="Your phone number"
                />
                <Field
                  label="Location"
                  icon={<FiMapPin />}
                  value={formData.location}
                  onChange={handleInputChange}
                  name="location"
                  isEditing={isEditing}
                  placeholder="City, Country"
                />
                <div className="md:col-span-2">
                  <Field
                    label="Headline"
                    value={formData.headline}
                    onChange={handleInputChange}
                    name="headline"
                    isEditing={isEditing}
                    placeholder="Senior Technical Recruiter at Acme Corp"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                    About you
                  </label>
                  {isEditing ? (
                    <textarea
                      name="bio"
                      value={formData.bio}
                      onChange={handleInputChange}
                      rows="4"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none text-sm resize-none"
                      placeholder="Tell us about your recruitment experience…"
                    />
                  ) : (
                    <p className="text-sm text-slate-700 whitespace-pre-line bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                      {formData.bio || "No bio provided"}
                    </p>
                  )}
                </div>
              </div>

              {isEditing && (
                <div className="flex justify-end gap-2 mt-6">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="inline-flex items-center gap-1.5 px-5 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-60"
                  >
                    <FiSave size={14} />
                    {isUpdating ? "Saving…" : "Save changes"}
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* ── Network panel ─────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Your network
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Connections, followers and pending requests
              </p>
            </div>
            <div className="flex bg-slate-100 rounded-xl p-1 gap-1 overflow-x-auto">
              {networkTabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setNetworkTab(t.id)}
                  className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    networkTab === t.id
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {t.label}
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      networkTab === t.id
                        ? "bg-slate-100 text-slate-600"
                        : "bg-white text-slate-500"
                    }`}
                  >
                    {t.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="px-5 sm:px-6 py-2">{renderNetworkList()}</div>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Helpers ─────────────────────────────────────────────── */

function Field({
  label,
  icon,
  value,
  onChange,
  name,
  readOnly,
  isEditing = true,
  placeholder,
}) {
  return (
    <div>
      <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
        {label}
      </label>
      {isEditing && !readOnly ? (
        <div className="relative">
          {icon && (
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 [&>svg]:h-3.5 [&>svg]:w-3.5">
              {icon}
            </span>
          )}
          <input
            type="text"
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className={`w-full ${
              icon ? "pl-10" : "pl-3.5"
            } pr-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none`}
          />
        </div>
      ) : (
        <p className="text-sm text-slate-800 flex items-center gap-2">
          {icon && (
            <span className="text-slate-400 [&>svg]:h-3.5 [&>svg]:w-3.5">
              {icon}
            </span>
          )}
          {value || <span className="text-slate-400">Not provided</span>}
        </p>
      )}
    </div>
  );
}

function MiniStat({ icon, label, value, highlight = false }) {
  return (
    <div
      className={`p-3 rounded-xl border ${
        highlight
          ? "bg-blue-50 border-blue-200"
          : "bg-slate-50 border-slate-100"
      }`}
    >
      <div
        className={`flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider mb-1 ${
          highlight ? "text-blue-600" : "text-slate-500"
        }`}
      >
        <span className="[&>svg]:h-3 [&>svg]:w-3">{icon}</span>
        {label}
      </div>
      <p className="text-lg font-semibold text-slate-900 leading-none">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

function Avatar({ user }) {
  return (
    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0 overflow-hidden">
      {user?.profilePicture ? (
        <img
          src={user.profilePicture}
          alt=""
          className="h-full w-full object-cover"
        />
      ) : (
        (user?.fullName?.charAt(0) || "U").toUpperCase()
      )}
    </div>
  );
}

function NetworkEmpty({ message }) {
  return (
    <div className="py-10 text-center">
      <div className="mx-auto h-10 w-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mb-2">
        <FiMessageCircle className="h-4 w-4" />
      </div>
      <p className="text-xs text-slate-500">{message}</p>
    </div>
  );
}