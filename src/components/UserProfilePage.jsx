import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import {
  FiBriefcase,
  FiAward,
  FiMail,
  FiMapPin,
  FiPhone,
  FiFileText,
  FiMessageSquare,
  FiDownload,
  FiUserPlus,
  FiUserCheck,
  FiUsers,
  FiEye,
  FiCheckCircle,
  FiX,
  FiPlus,
  FiBookOpen,
  FiFolder,
} from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../config/config";
import { formatDistanceToNow } from "date-fns";
import Chat from "./Chat";
import {
  getPublicProfile,
  recordProfileView,
  sendConnectionRequest,
  toggleFollow,
  removeConnection,
  blockUser,
  unblockUser,
} from "../services/userApi";

const UserProfilePage = () => {
  const { userId } = useParams();
  const [userData, setUserData] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [userApplications, setUserApplications] = useState([]);
  const [activeTab, setActiveTab] = useState("about");
  const [isLoading, setIsLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);

  // Chat popup
  const [chatOpen, setChatOpen] = useState(false);
  const [chatUser, setChatUser] = useState(null);

  // Networking state
  const [isConnected, setIsConnected] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const currentUserId = localStorage.getItem("jobuserId");

  const fetchAll = async () => {
    try {
      setIsLoading(true);
      setProfileError(null);

      // Privacy-aware profile
      const userRes = await getPublicProfile(userId, currentUserId);
      setUserData(userRes.data);

      // Determine relationship state (if viewing someone else and logged in)
      if (currentUserId && currentUserId !== userId) {
        // Record view
        recordProfileView(userId, currentUserId).catch(() => {});

        // Fetch current user's own doc to know connection/follow state
        try {
          const meRes = await axios.get(
            `${config.API_BASE_URL}api/users/${currentUserId}`
          );
          const me = meRes.data;
          setIsConnected(
            (me.connections || []).some((c) => (c._id || c) === userId)
          );
          setIsFollowing(
            (me.following || []).some((f) => (f._id || f) === userId)
          );
          setIsBlocked(
            (me.blockedUsers || []).some((b) => (b._id || b) === userId)
          );
        } catch {
          // ignore
        }
      }

      setFollowerCount((userRes.data.followers || []).length);

      // Posts (graceful fail)
      try {
        const postsRes = await axios.get(
          `${config.API_BASE_URL}api/jobpost/user/${userId}?populate=user,comments.user,likes.user`
        );
        setUserPosts(postsRes.data || []);
      } catch {
        setUserPosts([]);
      }

      // Applications (graceful fail)
      try {
        const appsRes = await axios.get(
          `${config.API_BASE_URL}api/jobapply/by-user/${userId}?populate=job`
        );
        setUserApplications(appsRes.data || []);
      } catch {
        setUserApplications([]);
      }
    } catch (err) {
      console.error("Error fetching user data:", err);
      setProfileError(
        err.response?.data?.message || "Could not load this profile"
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (userId) fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, currentUserId]);

  const getResumeUrl = (resumeLink) => {
    if (!resumeLink) return "";
    if (resumeLink.startsWith("http://") || resumeLink.startsWith("https://")) {
      return resumeLink;
    }
    return `${config.API_BASE_URL}resumes/${resumeLink}`;
  };

  const openChat = () => {
    if (!currentUserId) {
      toast.error("Please login to start a chat");
      return;
    }
    if (currentUserId === userId) {
      toast.info("You cannot message yourself");
      return;
    }
    if (isBlocked) {
      toast.error("Unblock this user to message them");
      return;
    }
    setChatUser(userId);
    setChatOpen(true);
  };

  const handleConnect = async () => {
    if (!currentUserId) {
      toast.error("Please login to connect");
      return;
    }
    setActionLoading(true);
    try {
      if (isConnected) {
        await removeConnection(currentUserId, userId);
        setIsConnected(false);
        toast.success("Connection removed");
      } else {
        const res = await sendConnectionRequest(currentUserId, userId);
        if (res.data.status === "accepted") {
          setIsConnected(true);
          toast.success("You are now connected!");
        } else {
          setRequestSent(true);
          toast.success("Connection request sent");
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to connect");
    } finally {
      setActionLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!currentUserId) {
      toast.error("Please login to follow");
      return;
    }
    try {
      const res = await toggleFollow(currentUserId, userId);
      setIsFollowing(res.data.following);
      setFollowerCount(res.data.followerCount);
      toast.success(res.data.message);
    } catch {
      toast.error("Could not follow");
    }
  };

  const handleBlockToggle = async () => {
    if (!currentUserId) return;
    try {
      if (isBlocked) {
        await unblockUser(currentUserId, userId);
        setIsBlocked(false);
        toast.success("User unblocked");
      } else {
        await blockUser(currentUserId, userId);
        setIsBlocked(true);
        setIsConnected(false);
        setIsFollowing(false);
        toast.success("User blocked");
      }
    } catch {
      toast.error("Action failed");
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (profileError || !userData) {
    return (
      <div className="max-w-md mx-auto text-center py-16 px-4">
        <div className="mx-auto h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center mb-4">
          <FiX className="h-6 w-6 text-slate-500" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 mb-1">
          {profileError || "User not found"}
        </h2>
        <Link
          to="/"
          className="text-blue-600 hover:underline mt-2 inline-block text-sm"
        >
          Return to home
        </Link>
      </div>
    );
  }

  const {
    fullName,
    email,
    role,
    profile,
    profilePicture,
    createdAt,
    headline,
    experiences,
    education,
    certifications,
    projects,
    languages,
    profileViews,
    connections,
    isVerified,
    isRecruiterVerified,
  } = userData;

  const memberSince = new Date(createdAt).getFullYear();
  const canInteract = currentUserId && currentUserId !== userId;

  // Tabs dynamically
  const tabs = [
    { id: "about", label: "About" },
    ...(experiences?.length ? [{ id: "experience", label: "Experience" }] : []),
    ...(education?.length ? [{ id: "education", label: "Education" }] : []),
    ...(projects?.length ? [{ id: "projects", label: "Projects" }] : []),
    { id: "posts", label: `Posts (${userPosts.length})` },
    { id: "applications", label: `Applications (${userApplications.length})` },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Profile Header */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden mb-6">
        <div className="h-28 bg-gradient-to-r from-blue-600 to-indigo-600" />
        <div className="p-6 md:p-8 -mt-16 flex flex-col md:flex-row items-start">
          <div className="mb-6 md:mb-0 md:mr-8 flex-shrink-0">
            <img
              src={profilePicture || "https://via.placeholder.com/150"}
              alt="Profile"
              className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
            />
          </div>

          <div className="flex-1 w-full">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                    {fullName}
                  </h1>
                  {(isVerified || isRecruiterVerified) && (
                    <span title="Verified" className="text-blue-600">
                      <FiCheckCircle className="h-5 w-5" />
                    </span>
                  )}
                </div>
                {headline && (
                  <p className="text-slate-600 mt-1 text-sm">{headline}</p>
                )}
                <div className="flex items-center mt-2 text-gray-600">
                  <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">
                    {role}
                  </span>
                  <span className="ml-3 text-sm text-gray-500">
                    Member since {memberSince}
                  </span>
                </div>

                {/* Stats row */}
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <FiUsers className="h-3.5 w-3.5" />
                    <strong className="text-slate-900">
                      {connections?.length || 0}
                    </strong>{" "}
                    connections
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <FiUserPlus className="h-3.5 w-3.5" />
                    <strong className="text-slate-900">{followerCount}</strong>{" "}
                    followers
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <FiEye className="h-3.5 w-3.5" />
                    <strong className="text-slate-900">
                      {profileViews || 0}
                    </strong>{" "}
                    views
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              {canInteract && (
                <div className="flex flex-wrap gap-2 self-start">
                  <button
                    onClick={handleConnect}
                    disabled={actionLoading || requestSent}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                      isConnected
                        ? "bg-slate-900 text-white hover:bg-slate-800"
                        : requestSent
                        ? "bg-slate-100 text-slate-500 cursor-default"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                  >
                    {isConnected ? (
                      <>
                        <FiUserCheck className="h-4 w-4" /> Connected
                      </>
                    ) : requestSent ? (
                      "Request sent"
                    ) : (
                      <>
                        <FiUserPlus className="h-4 w-4" /> Connect
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleFollow}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border transition ${
                      isFollowing
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {isFollowing ? "Following" : "Follow"}
                  </button>

                  <button
                    onClick={openChat}
                    disabled={isBlocked}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
                  >
                    <FiMessageSquare className="h-4 w-4" /> Message
                  </button>

                  <button
                    onClick={handleBlockToggle}
                    className="px-3 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200"
                  >
                    {isBlocked ? "Unblock" : "Block"}
                  </button>
                </div>
              )}
            </div>

            {/* Skills */}
            <div className="mt-4 flex flex-wrap gap-2">
              {(profile?.skills || []).map((skill, index) => (
                <span
                  key={index}
                  className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6 overflow-x-auto">
        <nav className="-mb-px flex space-x-8 min-w-max">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === t.id
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        {activeTab === "about" && (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">
                  Personal Information
                </h2>

                {email && (
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4 mt-1">
                      <FiMail className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Email</p>
                      <p className="text-gray-800">{email}</p>
                    </div>
                  </div>
                )}

                {profile?.phoneno && (
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4 mt-1">
                      <FiPhone className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Phone</p>
                      <p className="text-gray-800">{profile.phoneno}</p>
                    </div>
                  </div>
                )}

                {profile?.location && (
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4 mt-1">
                      <FiMapPin className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Location
                      </p>
                      <p className="text-gray-800">{profile.location}</p>
                    </div>
                  </div>
                )}

                {languages?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">
                      Languages
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {languages.map((l, i) => (
                        <span
                          key={i}
                          className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded"
                        >
                          {l.name} {l.proficiency ? `· ${l.proficiency}` : ""}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">
                  Professional Information
                </h2>

                {profile?.experience && (
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4 mt-1">
                      <FiBriefcase className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Experience Level
                      </p>
                      <p className="text-gray-800">{profile.experience}</p>
                    </div>
                  </div>
                )}

                {profile?.jobType && (
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4 mt-1">
                      <FiAward className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Job Type Preference
                      </p>
                      <p className="text-gray-800">{profile.jobType}</p>
                    </div>
                  </div>
                )}

                {profile?.resumeLink && (
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4 mt-1">
                      <FiFileText className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Resume
                      </p>
                      <a
                        href={getResumeUrl(profile.resumeLink)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline flex items-center"
                      >
                        <FiDownload className="mr-1" /> Download Resume
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {profile?.bio && (
              <div className="mt-8">
                <h2 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">
                  About
                </h2>
                <p className="text-gray-700 whitespace-pre-line">
                  {profile.bio}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "experience" && (
          <div className="p-6 space-y-5">
            {experiences.map((exp, i) => (
              <div key={i} className="flex gap-4">
                <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                  <FiBriefcase className="h-4 w-4 text-slate-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{exp.title}</p>
                  <p className="text-sm text-slate-600">
                    {exp.company}
                    {exp.employmentType ? ` · ${exp.employmentType}` : ""}
                    {exp.location ? ` · ${exp.location}` : ""}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {exp.startDate
                      ? new Date(exp.startDate).toLocaleDateString(undefined, {
                          month: "short",
                          year: "numeric",
                        })
                      : ""}
                    {" — "}
                    {exp.current
                      ? "Present"
                      : exp.endDate
                      ? new Date(exp.endDate).toLocaleDateString(undefined, {
                          month: "short",
                          year: "numeric",
                        })
                      : ""}
                  </p>
                  {exp.description && (
                    <p className="text-sm text-slate-700 mt-2 whitespace-pre-line">
                      {exp.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "education" && (
          <div className="p-6 space-y-5">
            {education.map((ed, i) => (
              <div key={i} className="flex gap-4">
                <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                  <FiBookOpen className="h-4 w-4 text-slate-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{ed.school}</p>
                  <p className="text-sm text-slate-600">
                    {[ed.degree, ed.fieldOfStudy].filter(Boolean).join(" · ")}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {ed.startYear || ""}
                    {ed.endYear ? ` — ${ed.endYear}` : ""}
                  </p>
                  {ed.description && (
                    <p className="text-sm text-slate-700 mt-2 whitespace-pre-line">
                      {ed.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "projects" && (
          <div className="p-6 space-y-5">
            {projects.map((p, i) => (
              <div key={i} className="flex gap-4">
                <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                  <FiFolder className="h-4 w-4 text-slate-600" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{p.name}</p>
                  {p.description && (
                    <p className="text-sm text-slate-700 mt-1 whitespace-pre-line">
                      {p.description}
                    </p>
                  )}
                  {p.link && (
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:underline mt-1 inline-block"
                    >
                      View project →
                    </a>
                  )}
                  {p.technologies?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {p.technologies.map((t, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "posts" && (
          <div className="divide-y divide-gray-100">
            {userPosts.length > 0 ? (
              userPosts.map((post) => (
                <div key={post._id} className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <img
                        src={
                          post.user?.profilePicture ||
                          "https://via.placeholder.com/40"
                        }
                        alt={post.user?.fullName}
                        className="w-10 h-10 rounded-full object-cover mr-3"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {post.user?.fullName || "Anonymous User"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDistanceToNow(new Date(post.createdAt), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-800 mb-3">{post.description}</p>

                  {post.media?.length > 0 && (
                    <div className="mb-3 rounded-lg overflow-hidden">
                      {post.media[0]?.mediaType === "image" ? (
                        <img
                          src={post.media[0].url}
                          alt="Post media"
                          className="w-full h-auto max-h-96 object-contain mx-auto"
                        />
                      ) : (
                        <video
                          src={post.media[0].url}
                          controls
                          className="w-full h-auto max-h-96 object-contain mx-auto"
                        />
                      )}
                    </div>
                  )}

                  <div className="flex items-center text-xs text-gray-500 space-x-4">
                    <span>{post.likes?.length || 0} likes</span>
                    <span>{post.comments?.length || 0} comments</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10 text-gray-500">
                <div className="mx-auto h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                  <FiFileText className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">
                  No posts yet
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  This user hasn't shared any posts yet
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "applications" && (
          <div className="p-6">
            {userApplications.length > 0 ? (
              <div className="space-y-4">
                {userApplications.map((application) => (
                  <div
                    key={application._id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-lg text-gray-800">
                          {application.job?.title ||
                            "Job Title Not Available"}
                        </h3>
                        <p className="text-gray-600 text-sm mt-1">
                          Applied on{" "}
                          {new Date(application.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          application.status === "applied"
                            ? "bg-blue-100 text-blue-800"
                            : application.status === "shortlisted" ||
                              application.status === "selected"
                            ? "bg-green-100 text-green-800"
                            : application.status === "reviewed"
                            ? "bg-yellow-100 text-yellow-800"
                            : application.status === "interviewed"
                            ? "bg-purple-100 text-purple-800"
                            : application.status === "hired"
                            ? "bg-green-200 text-green-900"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {application.status}
                      </span>
                    </div>

                    {application.job && (
                      <div className="mt-3 flex items-center text-sm text-gray-500">
                        <FiBriefcase className="mr-2" />
                        <span>{application.job.company}</span>
                        <span className="mx-2">•</span>
                        <FiMapPin className="mr-2" />
                        <span>{application.job.location}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-gray-500">
                <div className="mx-auto h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                  <FiBriefcase className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">
                  No job applications yet
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  This user hasn't applied to any jobs yet
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Chat popup */}
      {chatOpen && chatUser && (
        <div className="fixed bottom-4 right-4 z-[80]">
          <Chat
            mode="popup"
            initialUserId={chatUser}
            onClose={() => {
              setChatOpen(false);
              setChatUser(null);
            }}
          />
        </div>
      )}
    </div>
  );
};

export default UserProfilePage;