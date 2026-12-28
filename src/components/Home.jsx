import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {Link} from "react-router-dom"
import {
  FiSearch,
  FiBriefcase,
  FiMapPin,
  FiUser,
  FiHeart,
  FiMessageCircle,
  FiArrowRight,
  FiShare2,
  FiPlus,
  FiX,
  FiUpload,
  FiBookmark,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiDollarSign,
  FiAward,
  FiUsers,
} from "react-icons/fi";
import ReactPlayer from "react-player";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../config/config";
import { Skeleton } from "@mui/material";
import { formatDistanceToNow } from "date-fns";

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [isPosting, setIsPosting] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [showPostModal, setShowPostModal] = useState(false);
  const [postContent, setPostContent] = useState("");
  const [mediaFiles, setMediaFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [activeMediaIndex, setActiveMediaIndex] = useState({});
  const [showComments, setShowComments] = useState({});
  const [expandedPosts, setExpandedPosts] = useState({});
  const [activeTab, setActiveTab] = useState("feed");
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const userId = localStorage.getItem("jobuserId");
  const [userData, setUserData] = useState(null);
  const [isMuted, setIsMuted] = useState(true);
  const [stats, setStats] = useState({
    connections: 0,
    profileViews: 0,
    postImpressions: 0,
  });

  // Fetch user data and other content on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch user data
        if (userId) {
          const userRes = await axios.get(
            `${config.API_BASE_URL}api/users/${userId}`
          );
          setUserData(userRes.data);

          // Simulate stats (replace with actual API calls)
          setStats({
            connections: Math.floor(Math.random() * 500) + 100,
            profileViews: Math.floor(Math.random() * 2000) + 500,
            postImpressions: Math.floor(Math.random() * 10000) + 2000,
          });
        }

        // Fetch posts and jobs
        const [postsRes, jobsRes] = await Promise.all([
          axios.get(`${config.API_BASE_URL}api/jobpost/`),
          axios.get(`${config.API_BASE_URL}api/job/jobs`),
        ]);

        setPosts(postsRes.data);

        // Sort jobs by createdAt (newest first)
        const sortedJobs = jobsRes.data.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setJobs(sortedJobs);

        // Initialize media indexes
        const indexes = {};
        postsRes.data.forEach((post) => {
          if (post.media?.length > 0) {
            indexes[post._id] = 0;
          }
        });
        setActiveMediaIndex(indexes);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim() || searchLocation.trim()) {
      navigate(
        `/jobs?search=${encodeURIComponent(
          searchTerm
        )}&location=${encodeURIComponent(searchLocation)}`
      );
    }
  };

  const handleLikePost = async (postId) => {
    try {
      await axios.post(`${config.API_BASE_URL}api/jobpost/${postId}/like`, {
        userId: userId,
      });
      setPosts(
        posts.map((post) => {
          if (post._id === postId) {
            const isLiked = post.likes.includes(userId);
            return {
              ...post,
              likes: isLiked
                ? post.likes.filter((id) => id !== userId)
                : [...post.likes, userId],
            };
          }
          return post;
        })
      );
    } catch (err) {
      console.error("Error liking post:", err);
    }
  };

  const handleAddComment = async (postId, text) => {
    if (!text.trim()) return;

    try {
      const response = await axios.post(
        `${config.API_BASE_URL}api/jobpost/${postId}/comments`,
        { userId: userId, text }
      );

      setPosts(
        posts.map((post) => {
          if (post._id === postId) {
            return {
              ...post,
              comments: [...post.comments, response.data.comment],
            };
          }
          return post;
        })
      );
    } catch (err) {
      console.error("Error adding comment:", err);
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);

    // Check file sizes
    const oversizedFiles = files.filter((file) => file.size > 50 * 1024 * 1024); // 50MB limit
    if (oversizedFiles.length > 0) {
      toast.error("Please select files smaller than 50MB");
      return;
    }

    setMediaFiles(files);

    const previews = files.map((file) => ({
      url: URL.createObjectURL(file),
      type: file.type.startsWith("image") ? "image" : "video",
    }));
    setPreviewUrls(previews);
  };

  const removeMedia = (index) => {
    const updatedMedia = [...mediaFiles];
    const updatedPreviews = [...previewUrls];

    // Revoke the object URL to avoid memory leaks
    URL.revokeObjectURL(updatedPreviews[index].url);

    updatedMedia.splice(index, 1);
    updatedPreviews.splice(index, 1);
    setMediaFiles(updatedMedia);
    setPreviewUrls(updatedPreviews);
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!postContent.trim() && mediaFiles.length === 0) return;

    setIsPosting(true);

    try {
      const formData = new FormData();
      formData.append("description", postContent);
      formData.append("userId", userId);

      mediaFiles.forEach((file) => {
        formData.append("media", file);
      });

      const response = await axios.post(
        `${config.API_BASE_URL}api/jobpost/`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setPosts([response.data, ...posts]);
      setPostContent("");
      setMediaFiles([]);
      setPreviewUrls([]);
      setShowPostModal(false);

      toast.success("✅ Post created successfully!");
    } catch (err) {
      console.error("Error creating post:", err);
      toast.error("❌ Failed to create post. Please try again.");
    } finally {
      setIsPosting(false);
    }
  };

  const toggleComments = (postId) => {
    setShowComments((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  const toggleExpandPost = (postId) => {
    setExpandedPosts((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  const navigateMedia = (postId, direction) => {
    const post = posts.find((p) => p._id === postId);
    if (!post || !post.media) return;

    setActiveMediaIndex((prev) => {
      const currentIndex = prev[postId] || 0;
      let newIndex =
        direction === "next"
          ? (currentIndex + 1) % post.media.length
          : (currentIndex - 1 + post.media.length) % post.media.length;

      return {
        ...prev,
        [postId]: newIndex,
      };
    });
  };

  const handleJobClick = (jobId) => {
    navigate(`/jobdetails/${jobId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500 mb-4"></div>
          <p className="text-gray-600">Loading content...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
            <svg
              className="h-6 w-6 text-red-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Error Loading Content
          </h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center mx-auto"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row">
        {/* Left Sidebar - User Profile */}
        <div className="hidden lg:block lg:w-1/4 xl:w-1/5 p-4">
          <div className="bg-white rounded-xl shadow p-6 sticky top-4">
            {userData ? (
              <>
                <div className="flex flex-col items-center mb-6">
                  <div className="relative mb-4">
                    <div className="h-24 w-24 rounded-full bg-gradient-to-r from-blue-500 to-blue-300 flex items-center justify-center text-white text-3xl font-bold">
                      <img
                        src={userData.profilePicture}
                        alt="profile picture"
                        className="rounded-full"
                      />
                    </div>
                    <div className="absolute bottom-0 right-0 h-6 w-6 rounded-full bg-green-500 border-2 border-white"></div>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    {userData.fullName || "Anonymous User"}
                  </h3>
                  <p className="text-gray-500 text-sm">
                    {userData.headline || "Professional"}
                  </p>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Connections</span>
                    <span className="font-medium text-blue-600">
                      {stats.connections.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Profile Views</span>
                    <span className="font-medium text-blue-600">
                      {stats.profileViews.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Post Impressions</span>
                    <span className="font-medium text-blue-600">
                      {stats.postImpressions.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <button
                    className={`w-full flex items-center space-x-3 p-3 rounded-xl ${
                      activeTab === "feed"
                        ? "bg-blue-50 text-blue-600"
                        : "hover:bg-gray-100"
                    }`}
                    onClick={() => setActiveTab("feed")}
                  >
                    <div className="p-2 rounded-lg bg-blue-100">
                      <FiMessageCircle className="h-5 w-5" />
                    </div>
                    <span>Community Feed</span>
                  </button>
                  <button
                    className={`w-full flex items-center space-x-3 p-3 rounded-xl ${
                      activeTab === "jobs"
                        ? "bg-blue-50 text-blue-600"
                        : "hover:bg-gray-100"
                    }`}
                    onClick={() => setActiveTab("jobs")}
                  >
                    <div className="p-2 rounded-lg bg-blue-100">
                      <FiBriefcase className="h-5 w-5" />
                    </div>
                    <span>Job Openings</span>
                  </button>
                  <button
                    className="w-full flex items-center space-x-3 p-3 rounded-xl hover:bg-gray-100"
                    onClick={() => navigate("/jobs")}
                  >
                    <div className="p-2 rounded-lg bg-blue-100">
                      <FiSearch className="h-5 w-5" />
                    </div>
                    <span>Search Jobs</span>
                  </button>
                </div>

                <div className="mt-8">
                  <h3 className="font-medium text-gray-900 mb-3 flex items-center">
                    <FiAward className="mr-2" /> Skills & Endorsements
                  </h3>
                  <div className="space-y-3">
                    {userData.skills?.length > 0 ? (
                      userData.skills.slice(0, 5).map((skill, index) => (
                        <div key={index} className="flex justify-between">
                          <span className="text-sm">{skill}</span>
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                            {Math.floor(Math.random() * 20) + 1}+
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500">
                        Add your skills to showcase
                      </p>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <Skeleton
                  variant="circular"
                  width={96}
                  height={96}
                  className="mx-auto"
                />
                <Skeleton variant="text" width="80%" className="mx-auto" />
                <Skeleton variant="text" width="60%" className="mx-auto" />
                <div className="space-y-2 mt-4">
                  <Skeleton variant="rectangular" height={40} />
                  <Skeleton variant="rectangular" height={40} />
                  <Skeleton variant="rectangular" height={40} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 overflow-y-auto">
          {/* Search Section - Only visible on mobile */}
          <div className="lg:hidden mb-6">
            <div className="bg-white rounded-xl shadow p-4">
              <form onSubmit={handleSearch} className="space-y-3">
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiSearch className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-xl h-12"
                    placeholder="Job title or keywords"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiMapPin className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-xl h-12"
                    placeholder="Location"
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center px-4 py-3 border border-transparent text-sm font-medium rounded-xl shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 h-12"
                >
                  Search Jobs
                </button>
              </form>
            </div>
          </div>

          {/* Create Post Card */}
          <div className="bg-white rounded-xl shadow mb-6 p-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                  {userData?.profilePicture ? (
                    <img
                      src={userData.profilePicture}
                      alt={userData.fullName}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <FiUser className="h-5 w-5 text-blue-600" />
                  )}
                </div>
              </div>
              <button
                onClick={() => setShowPostModal(true)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full px-4 py-2 text-left transition-colors"
              >
                Share an update, idea, or opportunity...
              </button>
            </div>
            <div className="flex justify-between mt-3">
              <button
                className="flex items-center text-gray-500 hover:bg-gray-100 px-3 py-1.5 rounded-lg"
                onClick={() => {
                  setShowPostModal(true);
                  fileInputRef.current.click();
                }}
              >
                <FiUpload className="mr-1" /> Media
              </button>
              <button className="flex items-center text-gray-500 hover:bg-gray-100 px-3 py-1.5 rounded-lg">
                <FiBriefcase className="mr-1" /> Job
              </button>
              <button className="flex items-center text-gray-500 hover:bg-gray-100 px-3 py-1.5 rounded-lg">
                <FiAward className="mr-1" /> Achievement
              </button>
            </div>
          </div>

          {/* Tabs - Only visible on mobile */}
          <div className="lg:hidden flex border-b border-gray-200 mb-6">
            <button
              className={`flex-1 py-3 px-4 font-medium text-sm ${
                activeTab === "feed"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={() => setActiveTab("feed")}
            >
              Feed
            </button>
            <button
              className={`flex-1 py-3 px-4 font-medium text-sm ${
                activeTab === "jobs"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={() => setActiveTab("jobs")}
            >
              Jobs
            </button>
          </div>

          {activeTab === "feed" ? (
            <>
              {/* Community Feed Section */}
              <section>
                {posts.length > 0 ? (
                  <div className="space-y-4">
                    {posts.map((post) => (
                      <div
                        key={post._id}
                        className="bg-white rounded-xl shadow overflow-hidden"
                      >
                        {/* Post Header */}
                        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                          <div className="flex items-center">
                            <Link
                              to={`/user/${post.user?._id}`}
                              className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center"
                            >
                              {post.user?.profilePicture ? (
                                <img
                                  src={post.user.profilePicture}
                                  alt={post.user.fullName}
                                  className="h-full w-full rounded-full object-cover"
                                />
                              ) : (
                                <FiUser className="h-5 w-5 text-blue-600" />
                              )}
                            </Link>
                            <div className="ml-3">
                              <Link
                                to={`/user/${post.user?._id}`}
                                className="text-sm font-medium text-gray-900 hover:text-blue-600"
                              >
                                {post.user?.fullName || "Anonymous User"}
                              </Link>
                              <p className="text-xs text-gray-500">
                                {formatDistanceToNow(new Date(post.createdAt), {
                                  addSuffix: true,
                                })}
                              </p>
                            </div>
                          </div>
                          <button className="text-gray-400 hover:text-gray-600">
                            <FiBookmark className="h-5 w-5" />
                          </button>
                        </div>

                        {/* Post Content */}
                        <div className="p-4">
                          <div className="relative">
                            <p
                              className={`text-gray-800 mb-4 ${
                                expandedPosts[post._id] ? "" : "line-clamp-3"
                              }`}
                            >
                              {post.description}
                            </p>
                            {post.description.length > 100 && (
                              <button
                                onClick={() => toggleExpandPost(post._id)}
                                className="text-blue-600 hover:text-blue-800 text-sm pb-2"
                              >
                                {expandedPosts[post._id]
                                  ? "Show less"
                                  : "...Read more"}
                              </button>
                            )}
                          </div>

                          {/* Post Media Slider */}
                          {post.media?.length > 0 && (
                            <div className="mb-4 relative">
                              <div className="relative overflow-hidden rounded-xl bg-gray-100">
                                {post.media[activeMediaIndex[post._id] || 0]
                                  ?.mediaType === "image" ? (
                                  <img
                                    src={
                                      post.media[
                                        activeMediaIndex[post._id] || 0
                                      ].url
                                    }
                                    alt={`Post media ${
                                      activeMediaIndex[post._id] || 0
                                    }`}
                                    className="w-full h-auto max-h-96 object-contain mx-auto"
                                  />
                                ) : (
                                  <div
                                    className="relative pt-[56.25%] rounded-xl overflow-hidden bg-black"
                                    ref={(el) => {
                                      if (!el) return;
                                      const video = el.querySelector("video");
                                      if (!video) return;

                                      const observer = new IntersectionObserver(
                                        ([entry]) => {
                                          if (entry.isIntersecting) {
                                            video.play().catch(() => {});
                                          } else {
                                            video.pause();
                                          }
                                        },
                                        { threshold: 0.5 }
                                      );

                                      observer.observe(el);

                                      return () => observer.disconnect();
                                    }}
                                  >
                                    <video
                                      src={
                                        post.media[
                                          activeMediaIndex[post._id] || 0
                                        ].url
                                      }
                                      muted={isMuted}
                                      controls
                                      loop
                                      playsInline
                                      className="absolute top-0 left-0 w-full h-full object-contain"
                                    />
                                  </div>
                                )}
                              </div>

                              {/* Media Navigation */}
                              {post.media.length > 1 && (
                                <>
                                  <button
                                    onClick={() =>
                                      navigateMedia(post._id, "prev")
                                    }
                                    className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 rounded-full p-2 shadow-md hover:bg-opacity-100"
                                  >
                                    <FiChevronLeft className="h-5 w-5" />
                                  </button>
                                  <button
                                    onClick={() =>
                                      navigateMedia(post._id, "next")
                                    }
                                    className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 rounded-full p-2 shadow-md hover:bg-opacity-100"
                                  >
                                    <FiChevronRight className="h-5 w-5" />
                                  </button>
                                  <div className="flex justify-center mt-2 space-x-1">
                                    {post.media.map((_, idx) => (
                                      <button
                                        key={idx}
                                        onClick={() =>
                                          setActiveMediaIndex((prev) => ({
                                            ...prev,
                                            [post._id]: idx,
                                          }))
                                        }
                                        className={`h-2 w-2 rounded-full ${
                                          (activeMediaIndex[post._id] || 0) ===
                                          idx
                                            ? "bg-blue-600"
                                            : "bg-gray-300"
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </>
                              )}
                            </div>
                          )}

                          {/* Post Stats */}
                          <div className="flex items-center text-xs text-gray-500 space-x-4 mb-3">
                            <span>{post.likes.length} likes</span>
                            <span>{post.comments.length} comments</span>
                          </div>

                          {/* Post Actions */}
                          <div className="flex items-center justify-between border-t border-b border-gray-100 py-2">
                            <button
                              onClick={() => handleLikePost(post._id)}
                              className={`flex items-center justify-center py-2 w-full rounded-lg ${
                                post.likes.includes(userId)
                                  ? "text-blue-600 bg-blue-50"
                                  : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                              }`}
                            >
                              <FiHeart
                                className={`mr-2 ${
                                  post.likes.includes(userId)
                                    ? "fill-current"
                                    : ""
                                }`}
                              />{" "}
                              Like
                            </button>
                            <button
                              onClick={() => toggleComments(post._id)}
                              className="flex items-center justify-center py-2 w-full rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                            >
                              <FiMessageCircle className="mr-2" /> Comment
                            </button>
                            <button className="flex items-center justify-center py-2 w-full rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-50">
                              <FiShare2 className="mr-2" /> Share
                            </button>
                          </div>

                          {/* Comments Section */}
                          {showComments[post._id] && (
                            <div className="mt-4 space-y-3">
                              {/* Existing Comments */}
                              {post.comments.length > 0 ? (
                                post.comments.map((comment, idx) => (
                                  <div key={idx} className="flex">
                                    <div className="flex-shrink-0 mr-3">
                                      <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                                        {comment.user?.profilePicture ? (
                                          <img
                                            src={comment.user.profilePicture}
                                            alt={
                                              comment.user.fullName || "User"
                                            }
                                            className="h-full w-full rounded-full object-cover"
                                          />
                                        ) : (
                                          <FiUser className="h-4 w-4 text-gray-500" />
                                        )}
                                      </div>
                                    </div>
                                    <div className="flex-1">
                                      <p className="text-sm font-medium text-gray-900">
                                        {comment.user?.fullName ||
                                          "Anonymous User"}
                                        <span className="ml-2 text-xs text-gray-500">
                                          {formatDistanceToNow(
                                            new Date(comment.createdAt),
                                            {
                                              addSuffix: true,
                                            }
                                          )}
                                        </span>
                                      </p>

                                      <p className="text-sm text-gray-600">
                                        {comment.text}
                                      </p>
                                    </div>
                                  </div>
                                ))
                              ) : (
                                <p className="text-sm text-gray-500 text-center py-2">
                                  No comments yet
                                </p>
                              )}

                              {/* Add Comment */}
                              <div className="flex mt-4">
                                <div className="flex-shrink-0 mr-3">
                                  <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                                    {userData?.profilePicture ? (
                                      <img
                                        src={userData.profilePicture}
                                        alt={userData.fullName}
                                        className="h-full w-full rounded-full object-cover"
                                      />
                                    ) : (
                                      <FiUser className="h-4 w-4 text-gray-500" />
                                    )}
                                  </div>
                                </div>
                                <div className="flex-1">
                                  <input
                                    type="text"
                                    placeholder="Add a comment..."
                                    className="w-full border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                    onKeyPress={(e) => {
                                      if (
                                        e.key === "Enter" &&
                                        e.target.value.trim()
                                      ) {
                                        handleAddComment(
                                          post._id,
                                          e.target.value.trim()
                                        );
                                        e.target.value = "";
                                      }
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-xl shadow p-8 text-center">
                    <div className="mx-auto h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                      <FiMessageCircle className="h-8 w-8 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">
                      No posts yet
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Be the first to share something with the community!
                    </p>
                    <div className="mt-6">
                      <button
                        onClick={() => setShowPostModal(true)}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        <FiPlus className="mr-2" />
                        Create Post
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </>
          ) : (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                Latest Job Openings
              </h2>
              {jobs.length > 0 ? (
                jobs.map((job) => (
                  <div
                    key={job._id}
                    className="bg-white rounded-xl shadow overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => handleJobClick(job._id)}
                  >
                    <div className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold mr-4">
                            {job.company.charAt(0)}
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                              {job.title}
                            </h3>
                            <p className="text-gray-600">{job.company}</p>
                          </div>
                        </div>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {job.jobType}
                        </span>
                      </div>

                      <div className="mt-4">
                        <div className="flex flex-wrap gap-2 mb-3">
                          {job.skillsRequired
                            ?.slice(0, 3)
                            .map((skill, index) => (
                              <span
                                key={index}
                                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                              >
                                {skill}
                              </span>
                            ))}
                        </div>

                        <div className="flex items-center text-sm text-gray-500 space-x-4">
                          <span className="flex items-center">
                            <FiMapPin className="mr-1" /> {job.location}
                          </span>
                          <span className="flex items-center">
                            <FiDollarSign className="mr-1" /> {job.salaryRange}
                          </span>
                          <span className="flex items-center">
                            <FiClock className="mr-1" />{" "}
                            {formatDistanceToNow(new Date(job.createdAt), {
                              addSuffix: true,
                            })}
                          </span>
                        </div>

                        <p className="mt-3 text-sm text-gray-600 line-clamp-2">
                          {job.description}
                        </p>
                      </div>

                      <div className="mt-6 flex justify-between items-center">
                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center">
                          View Details <FiArrowRight className="ml-1" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white rounded-xl shadow p-8 text-center">
                  <div className="mx-auto h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                    <FiBriefcase className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">
                    No job openings currently
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Check back later for new opportunities
                  </p>
                </div>
              )}
              <div className="text-center mt-6">
                <button
                  onClick={() => navigate("/jobs")}
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  View All Jobs
                </button>
              </div>
            </section>
          )}
        </main>

        {/* Right Sidebar - Only visible on larger screens */}
        <div className="hidden lg:block lg:w-1/4 xl:w-1/5 p-4">
          <div className="space-y-6 sticky top-4">
            {/* Latest Jobs */}
            <div className="bg-white rounded-xl shadow p-4">
              <h3 className="font-medium text-gray-900 mb-4 flex items-center">
                <FiBriefcase className="mr-2" /> Latest Jobs
              </h3>
              <div className="space-y-4">
                {jobs.slice(0, 4).map((job) => (
                  <div
                    key={job._id}
                    className="p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50"
                    onClick={() => handleJobClick(job._id)}
                  >
                    <h4 className="font-medium text-gray-900">{job.title}</h4>
                    <p className="text-sm text-gray-600">{job.company}</p>
                    <div className="flex items-center mt-2 text-xs text-gray-500">
                      <FiMapPin className="mr-1" />
                      <span>{job.location}</span>
                    </div>
                  </div>
                ))}
                <button
                  className="w-full text-blue-600 hover:text-blue-800 text-sm font-medium"
                  onClick={() => navigate("/jobs")}
                >
                  View all jobs →
                </button>
              </div>
            </div>

            {/* Who's Hiring */}
            <div className="bg-white rounded-xl shadow p-4">
              <h3 className="font-medium text-gray-900 mb-4 flex items-center">
                <FiUsers className="mr-2" /> Who's Hiring
              </h3>
              <div className="space-y-3">
                {[
                  {
                    name: "Google",
                    positions: 5,
                    color: "bg-red-100",
                    textColor: "text-red-600",
                  },
                  {
                    name: "Amazon",
                    positions: 12,
                    color: "bg-yellow-100",
                    textColor: "text-yellow-600",
                  },
                  {
                    name: "Microsoft",
                    positions: 8,
                    color: "bg-green-100",
                    textColor: "text-green-600",
                  },
                  {
                    name: "Apple",
                    positions: 7,
                    color: "bg-gray-100",
                    textColor: "text-gray-600",
                  },
                ].map((company, index) => (
                  <div
                    key={index}
                    className="flex items-center p-2 hover:bg-gray-50 rounded-lg"
                  >
                    <div
                      className={`h-10 w-10 rounded-full ${company.color} flex items-center justify-center mr-3`}
                    >
                      <span className={`${company.textColor} font-medium`}>
                        {company.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{company.name}</p>
                      <p className="text-xs text-gray-500">
                        {company.positions} open positions
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full text-blue-600 hover:text-blue-800 text-sm font-medium mt-3">
                View all companies
              </button>
            </div>

            {/* Learning Section */}
            <div className="bg-white rounded-xl shadow p-4">
              <h3 className="font-medium text-gray-900 mb-4">
                AI-Powered Career Tips
              </h3>
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm font-medium">
                    "Based on your profile, consider learning React Native"
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Suggested by AI</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm font-medium">
                    "Your skills match 85% of Full Stack Developer roles"
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Suggested by AI</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Post Modal */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6 relative">
            <button
              onClick={() => setShowPostModal(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
            >
              <FiX className="h-5 w-5" />
            </button>

            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Create a Post
            </h2>

            <form onSubmit={handlePostSubmit}>
              <textarea
                rows="4"
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring focus:ring-blue-200 focus:outline-none"
                placeholder="What's on your mind?"
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
              />

              {previewUrls.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-4">
                  {previewUrls.map((preview, index) => (
                    <div key={index} className="relative">
                      {preview.type === "image" ? (
                        <img
                          src={preview.url}
                          alt={`Preview ${index}`}
                          className="h-24 w-full object-cover rounded-lg"
                        />
                      ) : (
                        <div className="h-24 w-full bg-gray-200 rounded-lg flex items-center justify-center">
                          <FiUpload className="h-8 w-8 text-gray-500" />
                          <span className="text-xs ml-1">Video</span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeMedia(index)}
                        className="absolute top-1 right-1 bg-black bg-opacity-50 text-white rounded-full p-1 hover:bg-opacity-70"
                      >
                        <FiX className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-between items-center mt-4">
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current.click()}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full"
                    title="Add media"
                  >
                    <FiUpload className="h-5 w-5" />
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    multiple
                    accept="image/*,video/*"
                  />
                </div>

                <button
                  type="submit"
                  disabled={
                    isPosting ||
                    (!postContent.trim() && mediaFiles.length === 0)
                  }
                  className={`px-4 py-2 rounded-lg font-medium flex items-center justify-center gap-2 ${
                    !postContent.trim() && mediaFiles.length === 0
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  {isPosting ? (
                    <>
                      <svg
                        className="animate-spin h-4 w-4 text-white"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8H4z"
                        />
                      </svg>
                      Posting...
                    </>
                  ) : (
                    "Post"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
