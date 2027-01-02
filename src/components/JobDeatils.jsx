import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import {
  FiArrowLeft,
  FiBriefcase,
  FiMapPin,
  FiDollarSign,
  FiClock,
  FiUser,
  FiCalendar,
  FiMail,
  FiExternalLink,
  FiBookmark,
  FiShare2,
  FiCheckCircle,
  FiAward,
  FiLayers,
  FiBarChart2,
  FiX,
  FiUpload,
  FiCopy,
  FiArrowUpRight,
  FiCheck,
  FiSend,
  FiMessageCircle,
  FiSearch,
} from "react-icons/fi";
import {
  FacebookShareButton,
  LinkedinShareButton,
  TwitterShareButton,
  FacebookIcon,
  TwitterIcon,
  LinkedinIcon,
} from "react-share";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../config/config";
import Chat from "./Chat";
import {
  getConversations,
  getOrCreateConversation,
  sendMessage,
  searchUsers as searchUsersApi,
} from "../services/chatApi";

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [isApplying, setIsApplying] = useState(false);
  const [applicationError, setApplicationError] = useState("");
  const [applicationSuccess, setApplicationSuccess] = useState(false);
  const [showShareOptions, setShowShareOptions] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [similarJobs, setSimilarJobs] = useState([]);
  const [loadingSimilar, setLoadingSimilar] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // Chat popup state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatUser, setChatUser] = useState(null);

  // Share-to-messages modal state
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareConversations, setShareConversations] = useState([]);
  const [shareSearch, setShareSearch] = useState("");
  const [shareSearchResults, setShareSearchResults] = useState([]);
  const [loadingShareUsers, setLoadingShareUsers] = useState(false);
  const [sendingJobTo, setSendingJobTo] = useState(null);

  const currentUserId = localStorage.getItem("jobuserId");
  const currentJobUrl = `${window.location.origin}/jobdetails/${id}`;

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        const response = await axios.get(
          `${config.API_BASE_URL}api/job/jobs/${id}`
        );
        setJob(response.data);

        const savedJobsByUser = JSON.parse(
          localStorage.getItem("savedJobs") || "{}"
        );
        const userSavedJobs = savedJobsByUser[currentUserId] || [];
        setSaved(userSavedJobs.includes(id));

        setLoadingSimilar(true);
        try {
          const allJobsRes = await axios.get(
            `${config.API_BASE_URL}api/job/jobs`
          );
          const current = response.data;
          const similar = (allJobsRes.data || [])
            .filter(
              (j) =>
                j._id !== current._id &&
                (j.category === current.category ||
                  j.company === current.company)
            )
            .slice(0, 3);
          setSimilarJobs(similar);
        } catch (e) {
          // ignore
        } finally {
          setLoadingSimilar(false);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchJobDetails();
  }, [id, currentUserId]);

  const handleSaveJob = () => {
    if (!currentUserId) {
      toast.error("Please login to save jobs");
      navigate("/auth?type=login");
      return;
    }
    const savedJobsByUser = JSON.parse(
      localStorage.getItem("savedJobs") || "{}"
    );
    const userSavedJobs = savedJobsByUser[currentUserId] || [];

    if (saved) {
      savedJobsByUser[currentUserId] = userSavedJobs.filter(
        (jobId) => jobId !== id
      );
      toast.success("Job removed from saved");
    } else {
      if (!userSavedJobs.includes(id)) {
        savedJobsByUser[currentUserId] = [...userSavedJobs, id];
      }
      toast.success("Job saved");
    }
    localStorage.setItem("savedJobs", JSON.stringify(savedJobsByUser));
    setSaved(!saved);
  };

  const copyToClipboard = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(currentJobUrl);
      } else {
        const ta = document.createElement("textarea");
        ta.value = currentJobUrl;
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopySuccess(true);
      toast.success("Link copied");
      setTimeout(() => setCopySuccess(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
    setShowShareOptions(false);
  };

  // ── Share job via chat message ──
  const buildJobShareMessage = () => {
    const lines = [
      `📌 Job Opportunity: ${job.title}`,
      `🏢 Company: ${job.company}`,
      job.location ? `📍 Location: ${job.location}` : null,
      job.jobType ? `🕒 Type: ${job.jobType}` : null,
      job.salaryRange ? `💰 Salary: ${job.salaryRange}` : null,
      job.experienceLevel ? `🎯 Experience: ${job.experienceLevel}` : null,
      "",
      job.description
        ? `${job.description.slice(0, 200)}${job.description.length > 200 ? "…" : ""}`
        : null,
      "",
      `🔗 ${currentJobUrl}`,
    ].filter(Boolean);
    return lines.join("\n");
  };

  const openShareToMessages = async () => {
    if (!currentUserId) {
      toast.error("Please login to share jobs in messages");
      navigate("/auth?type=login");
      return;
    }
    setShowShareOptions(false);
    setShowShareModal(true);
    setShareSearch("");
    setShareSearchResults([]);
    setLoadingShareUsers(true);
    try {
      const res = await getConversations(currentUserId);
      setShareConversations(res.data || []);
    } catch (err) {
      console.error("Failed to load conversations:", err);
      toast.error("Could not load your chats");
    } finally {
      setLoadingShareUsers(false);
    }
  };

  const searchShareUsers = async (q) => {
    setShareSearch(q);
    if (!q.trim()) {
      setShareSearchResults([]);
      return;
    }
    setLoadingShareUsers(true);
    try {
      const res = await searchUsersApi(q, currentUserId);
      setShareSearchResults(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Search users failed:", err);
      setShareSearchResults([]);
    } finally {
      setLoadingShareUsers(false);
    }
  };

  const sendJobToUser = async (user) => {
    if (!user?._id) return;
    setSendingJobTo(user._id);
    try {
      const convoRes = await getOrCreateConversation(currentUserId, user._id);
      const conversationId = convoRes.data?._id;
      if (!conversationId) throw new Error("Conversation not created");

      const messageText = buildJobShareMessage();
      await sendMessage(conversationId, currentUserId, messageText);

      toast.success(`Job sent to ${user.fullName || "user"} in Messages`);
      setShowShareModal(false);
      setSendingJobTo(null);

      // Optional: open the floating chat with that user so they see it
      // setChatUser(user._id);
      // setChatOpen(true);
    } catch (err) {
      console.error("Share job failed:", err);
      toast.error("Failed to send job in messages");
      setSendingJobTo(null);
    }
  };

  const handleApply = async () => {
    if (!currentUserId) {
      setApplicationError("Please login to apply");
      return;
    }
    if (!resumeFile) {
      setApplicationError("Please upload your resume");
      return;
    }
    setIsApplying(true);
    setApplicationError("");
    try {
      const formData = new FormData();
      formData.append("resume", resumeFile);
      await axios.post(
        `${config.API_BASE_URL}api/jobapply/apply/${currentUserId}/${id}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setApplicationSuccess(true);
      setTimeout(() => {
        setShowApplyModal(false);
        setApplicationSuccess(false);
        setResumeFile(null);
      }, 2000);
    } catch (err) {
      setApplicationError(
        err.response?.data?.message || "Failed to apply. Please try again."
      );
    } finally {
      setIsApplying(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setApplicationError("File size must be under 5MB");
      return;
    }
    if (
      ![
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ].includes(file.type)
    ) {
      setApplicationError("Upload a PDF or Word document");
      return;
    }
    setResumeFile(file);
    setApplicationError("");
  };

  const closeApplyModal = () => {
    setShowApplyModal(false);
    setResumeFile(null);
    setApplicationError("");
  };

  const openChatWithRecruiter = () => {
    if (!currentUserId) {
      toast.error("Please login to message the recruiter");
      navigate("/auth?type=login");
      return;
    }
    const recruiterId = job?.postedBy?._id;
    if (!recruiterId) {
      toast.error("Recruiter information not available");
      return;
    }
    if (recruiterId === currentUserId) {
      toast.info("This job was posted by you");
      return;
    }
    setChatUser(recruiterId);
    setChatOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 rounded-full border-4 border-slate-200" />
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-slate-900 border-r-slate-900 animate-spin" />
          </div>
          <p className="mt-4 text-sm text-slate-500">Loading…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 max-w-sm w-full text-center">
          <div className="mx-auto h-10 w-10 rounded-xl bg-red-50 flex items-center justify-center mb-4">
            <FiX className="h-5 w-5 text-red-500" />
          </div>
          <h2 className="text-base font-semibold text-slate-900 mb-1">
            Couldn't load job
          </h2>
          <p className="text-sm text-slate-500 mb-5">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="px-5 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 max-w-sm w-full text-center">
          <div className="mx-auto h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center mb-4">
            <FiBriefcase className="h-5 w-5 text-slate-500" />
          </div>
          <h2 className="text-base font-semibold text-slate-900 mb-1">
            Job not found
          </h2>
          <p className="text-sm text-slate-500 mb-5">
            This job may have been removed.
          </p>
          <button
            onClick={() => navigate("/jobs")}
            className="px-5 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
          >
            Browse jobs
          </button>
        </div>
      </div>
    );
  }

  const requirements = job.requirements
    ? job.requirements.split("\n").filter((r) => r.trim())
    : [];
  const responsibilities = job.responsibilities
    ? job.responsibilities.split("\n").filter((r) => r.trim())
    : [];
  const skills = job.skills
    ? job.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : job.skillsRequired || [];

  const tabs = [
    { id: "overview", label: "Overview" },
    ...(requirements.length > 0
      ? [{ id: "requirements", label: "Requirements" }]
      : []),
    ...(responsibilities.length > 0
      ? [{ id: "responsibilities", label: "Responsibilities" }]
      : []),
  ];

  const canMessageRecruiter =
    job.postedBy?._id && currentUserId && currentUserId !== job.postedBy._id;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* ── Sticky header ───────────────────────────────────── */}
      <div className="sticky top-0 z-30 bg-white/85 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors"
          >
            <FiArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to jobs</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSaveJob}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                saved
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <FiBookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
              <span className="hidden sm:inline">{saved ? "Saved" : "Save"}</span>
            </button>

            <div className="relative">
              <button
                onClick={() => setShowShareOptions((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                <FiShare2 className="h-4 w-4" />
                <span className="hidden sm:inline">Share</span>
              </button>

              {showShareOptions && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowShareOptions(false)}
                  />
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-2xl z-50 border border-slate-100 p-1.5">
                    {/* NEW: Share to messages */}
                    <button
                      onClick={openShareToMessages}
                      className="flex items-center w-full px-3 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-700 rounded-xl transition-colors"
                    >
                      <FiMessageCircle className="h-5 w-5 mr-3 text-blue-600" />
                      Share in Messages
                    </button>

                    <div className="my-1 h-px bg-slate-100" />

                    <ShareItem>
                      <FacebookShareButton
                        url={currentJobUrl}
                        quote={`Check out this job: ${job.title} at ${job.company}`}
                        className="flex items-center w-full px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-xl transition-colors"
                      >
                        <FacebookIcon size={22} round className="mr-3" />
                        Facebook
                      </FacebookShareButton>
                    </ShareItem>
                    <ShareItem>
                      <TwitterShareButton
                        url={currentJobUrl}
                        title={`${job.title} at ${job.company}`}
                        className="flex items-center w-full px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-xl transition-colors"
                      >
                        <TwitterIcon size={22} round className="mr-3" />
                        Twitter
                      </TwitterShareButton>
                    </ShareItem>
                    <ShareItem>
                      <LinkedinShareButton
                        url={currentJobUrl}
                        title={job.title}
                        summary={job.description?.substring(0, 200)}
                        source="JobConnect"
                        className="flex items-center w-full px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-xl transition-colors"
                      >
                        <LinkedinIcon size={22} round className="mr-3" />
                        LinkedIn
                      </LinkedinShareButton>
                    </ShareItem>
                    <button
                      onClick={copyToClipboard}
                      className="flex items-center w-full px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-xl transition-colors"
                    >
                      {copySuccess ? (
                        <FiCheck className="h-5 w-5 mr-3 text-emerald-500" />
                      ) : (
                        <FiCopy className="h-5 w-5 mr-3 text-slate-500" />
                      )}
                      {copySuccess ? "Copied!" : "Copy link"}
                    </button>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setShowApplyModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 transition-colors"
            >
              Apply
            </button>
          </div>
        </div>
      </div>

      {/* ── Page ─────────────────────────────────────────────── */}
      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary card */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 mb-6">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            {job.companylogo ? (
              <img
                src={job.companylogo}
                alt={job.company}
                className="h-16 w-16 object-contain bg-white p-2 rounded-xl border border-slate-200 flex-shrink-0"
              />
            ) : (
              <div className="h-16 w-16 rounded-xl bg-slate-900 text-white flex items-center justify-center text-xl font-semibold flex-shrink-0">
                {job.company?.charAt(0) || "C"}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="text-[11px] font-medium tracking-widest uppercase text-slate-500">
                  Job opening
                </span>
                {job.remote && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <FiCheckCircle className="h-3 w-3" />
                    Remote
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 leading-tight">
                {job.title}
              </h1>
              <p className="text-slate-600 mt-1">{job.company}</p>

              <div className="flex flex-wrap gap-2 mt-4">
                {job.location && (
                  <Chip icon={<FiMapPin />} text={job.location} />
                )}
                {job.salaryRange && (
                  <Chip icon={<FiDollarSign />} text={job.salaryRange} />
                )}
                {job.jobType && <Chip icon={<FiClock />} text={job.jobType} />}
                {job.experienceLevel && (
                  <Chip icon={<FiBriefcase />} text={job.experienceLevel} />
                )}
              </div>
            </div>
          </div>

          {/* Key facts row */}
          {(job.experience ||
            job.vacancy ||
            job.startDate ||
            job.createdAt) && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100">
              {job.experience && (
                <FactCard
                  icon={<FiBriefcase />}
                  label="Experience"
                  value={job.experience}
                />
              )}
              {job.vacancy && (
                <FactCard
                  icon={<FiUser />}
                  label="Vacancy"
                  value={`${job.vacancy} position${job.vacancy > 1 ? "s" : ""}`}
                />
              )}
              {job.startDate && (
                <FactCard
                  icon={<FiCalendar />}
                  label="Start date"
                  value={new Date(job.startDate).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                />
              )}
              {job.createdAt && (
                <FactCard
                  icon={<FiAward />}
                  label="Posted"
                  value={new Date(job.createdAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                />
              )}
            </div>
          )}
        </section>

        {/* Two-column body */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          {/* Left: content */}
          <div className="min-w-0 space-y-5">
            {/* Tabs */}
            {tabs.length > 1 && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-1.5 flex gap-1">
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
                      activeTab === t.id
                        ? "bg-slate-900 text-white"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            )}

            {/* Overview */}
            {activeTab === "overview" && job.description && (
              <SectionCard
                icon={<FiLayers />}
                title="About this role"
                accent="text-slate-700"
              >
                <div className="space-y-3 text-[15px] text-slate-700 leading-relaxed">
                  {job.description
                    .split("\n")
                    .filter((p) => p.trim())
                    .map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                </div>
              </SectionCard>
            )}

            {/* Requirements */}
            {activeTab === "requirements" && requirements.length > 0 && (
              <SectionCard
                icon={<FiCheckCircle />}
                title="Requirements"
                accent="text-emerald-600"
              >
                <ul className="space-y-3">
                  {requirements.map((req, i) => (
                    <li
                      key={i}
                      className="flex gap-3 text-[15px] text-slate-700 leading-relaxed"
                    >
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </SectionCard>
            )}

            {/* Responsibilities */}
            {activeTab === "responsibilities" &&
              responsibilities.length > 0 && (
                <SectionCard
                  icon={<FiBarChart2 />}
                  title="Key responsibilities"
                  accent="text-purple-600"
                >
                  <ul className="space-y-3">
                    {responsibilities.map((r, i) => (
                      <li
                        key={i}
                        className="flex gap-3 text-[15px] text-slate-700 leading-relaxed"
                      >
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-purple-500 flex-shrink-0" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </SectionCard>
              )}

            {/* Skills */}
            {skills.length > 0 && (
              <SectionCard
                icon={<FiAward />}
                title="Skills"
                accent="text-blue-600"
              >
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200/60"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </SectionCard>
            )}

            {/* Apply banner */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Ready to apply?
                </h3>
                {job.startDate && (
                  <p className="text-sm text-slate-500 mt-1">
                    Start date:{" "}
                    {new Date(job.startDate).toLocaleDateString(undefined, {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  onClick={() => setShowApplyModal(true)}
                  className="px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-xl hover:bg-slate-800 transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  Apply now <FiArrowUpRight className="h-4 w-4" />
                </button>

                {/* Message recruiter */}
                {canMessageRecruiter && (
                  <button
                    onClick={openChatWithRecruiter}
                    className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-xl hover:bg-slate-50 transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <FiMessageCircle className="h-4 w-4" /> Message recruiter
                  </button>
                )}

                {/* NEW: Share to a friend */}
                <button
                  onClick={openShareToMessages}
                  className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-xl hover:bg-slate-50 transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <FiShare2 className="h-4 w-4" /> Share with a friend
                </button>
              </div>
            </div>
          </div>

          {/* Right rail */}
          <aside className="space-y-5 lg:sticky lg:top-20">
            {/* Recruiter */}
            {(job.postedBy?.fullName || job.postedBy?.email) && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-4">
                  Recruiter
                </h3>
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-11 w-11 rounded-full bg-slate-900 text-white flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {job.postedBy?.profilePicture ? (
                      <img
                        src={job.postedBy.profilePicture}
                        alt={job.postedBy.fullName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <FiUser className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 text-sm truncate">
                      {job.postedBy?.fullName}
                    </p>
                    {job.postedBy?.position && (
                      <p className="text-xs text-slate-500 truncate">
                        {job.postedBy.position}
                      </p>
                    )}
                  </div>
                </div>
                <div className="space-y-2.5 text-sm">
                  {job.postedBy?.email && (
                    <a
                      href={`mailto:${job.postedBy.email}`}
                      className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition-colors"
                    >
                      <FiMail className="h-4 w-4 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{job.postedBy.email}</span>
                    </a>
                  )}
                  {job.postedBy?.createdAt && (
                    <div className="flex items-center gap-2 text-slate-600">
                      <FiCalendar className="h-4 w-4 text-slate-400 flex-shrink-0" />
                      <span className="text-xs">
                        Member since{" "}
                        {new Date(job.postedBy.createdAt).toLocaleDateString(
                          undefined,
                          { month: "short", year: "numeric" }
                        )}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  {canMessageRecruiter && (
                    <button
                      onClick={openChatWithRecruiter}
                      className="w-full py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <FiMessageCircle className="h-4 w-4" /> Message
                    </button>
                  )}
                  {job.postedBy?._id && (
                    <button
                      onClick={() => navigate(`/user/${job.postedBy._id}`)}
                      className="w-full py-2 border border-slate-200 text-slate-700 text-sm font-medium rounded-xl hover:bg-slate-50 transition-colors"
                    >
                      View profile
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* About company */}
            {job.companyDescription && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-3">
                  About {job.company}
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {job.companyDescription}
                </p>
              </div>
            )}

            {/* Similar jobs */}
            {(loadingSimilar || similarJobs.length > 0) && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-3">
                  Similar jobs
                </h3>
                {loadingSimilar ? (
                  <div className="space-y-2">
                    {[1, 2].map((i) => (
                      <div
                        key={i}
                        className="h-16 rounded-xl bg-slate-100 animate-pulse"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {similarJobs.map((sj) => (
                      <Link
                        key={sj._id}
                        to={`/jobdetails/${sj._id}`}
                        className="block p-3 rounded-xl hover:bg-slate-50 transition-colors group"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-medium text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                            {sj.title}
                          </h4>
                          <FiArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-600 flex-shrink-0 mt-0.5" />
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {sj.company}
                        </p>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {sj.location && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              {sj.location}
                            </span>
                          )}
                          {sj.jobType && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">
                              {sj.jobType}
                            </span>
                          )}
                        </div>
                      </Link>
                    ))}
                    <button
                      onClick={() => navigate("/jobs")}
                      className="w-full text-blue-600 hover:text-blue-700 text-xs font-medium pt-2 flex items-center justify-center gap-1"
                    >
                      View all jobs <FiExternalLink className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      </main>

      {/* ── Apply modal ──────────────────────────────────────── */}
      {showApplyModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
          onClick={closeApplyModal}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Apply for this position
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {job.title} · {job.company}
                </p>
              </div>
              <button
                onClick={closeApplyModal}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            {applicationSuccess ? (
              <div className="px-6 py-10 text-center">
                <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-50 flex items-center justify-center mb-4">
                  <FiCheckCircle className="h-7 w-7 text-emerald-600" />
                </div>
                <h4 className="text-lg font-semibold text-slate-900 mb-1">
                  Application submitted
                </h4>
                <p className="text-sm text-slate-500">
                  Your application has been received.
                </p>
              </div>
            ) : (
              <div className="px-6 py-5">
                {!currentUserId ? (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 mb-4">
                    <p className="text-sm text-amber-800">
                      You need to be signed in to apply.
                    </p>
                    <button
                      onClick={() => navigate("/auth?type=login")}
                      className="mt-3 px-4 py-2 bg-amber-600 text-white text-sm font-medium rounded-lg hover:bg-amber-700 transition-colors"
                    >
                      Sign in
                    </button>
                  </div>
                ) : (
                  <>
                    <label className="block text-[13px] font-medium text-slate-700 mb-2">
                      Resume (PDF or Word, max 5MB)
                    </label>
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                      <div className="flex flex-col items-center justify-center px-4 text-center">
                        <FiUpload className="text-slate-400 text-2xl mb-2" />
                        <p className="text-sm text-slate-600">
                          {resumeFile ? (
                            <span className="font-medium text-slate-900">
                              {resumeFile.name}
                            </span>
                          ) : (
                            <>
                              <span className="font-medium text-blue-600">
                                Click to upload
                              </span>{" "}
                              or drag & drop
                            </>
                          )}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          PDF, DOC, DOCX
                        </p>
                      </div>
                      <input
                        type="file"
                        className="hidden"
                        onChange={handleFileChange}
                        accept=".pdf,.doc,.docx"
                      />
                    </label>

                    {applicationError && (
                      <div className="mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                        {applicationError}
                      </div>
                    )}
                  </>
                )}

                <div className="flex justify-end gap-2 mt-5 pt-4 border-t border-slate-100">
                  <button
                    onClick={closeApplyModal}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    Cancel
                  </button>
                  {currentUserId && (
                    <button
                      onClick={handleApply}
                      disabled={isApplying || !resumeFile}
                      className={`px-5 py-2.5 rounded-xl text-sm font-medium inline-flex items-center gap-2 transition-all ${
                        isApplying || !resumeFile
                          ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                          : "bg-slate-900 text-white hover:bg-slate-800"
                      }`}
                    >
                      {isApplying ? (
                        <>
                          <svg
                            className="animate-spin h-4 w-4"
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
                          Applying…
                        </>
                      ) : (
                        <>
                          <FiSend className="h-4 w-4" />
                          Submit application
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Share Job in Messages Modal ──────────────────────── */}
      {showShareModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
          onClick={() => setShowShareModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 pt-5 pb-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Share job in Messages
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {job.title} · {job.company}
                </p>
              </div>
              <button
                onClick={() => setShowShareModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            <div className="px-5 py-4">
              {/* Search bar */}
              <div className="relative mb-4">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={shareSearch}
                  onChange={(e) => searchShareUsers(e.target.value)}
                  placeholder="Search a friend by name or email…"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 text-sm text-slate-900 placeholder-slate-400 border border-slate-200 focus:bg-white focus:border-blue-500 focus:outline-none transition-all"
                />
              </div>

              <div className="max-h-80 overflow-y-auto -mx-1">
                {loadingShareUsers ? (
                  <div className="space-y-2 p-1">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-14 rounded-xl bg-slate-100 animate-pulse"
                      />
                    ))}
                  </div>
                ) : shareSearch.trim() ? (
                  shareSearchResults.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-8">
                      No users found
                    </p>
                  ) : (
                    shareSearchResults.map((u) => (
                      <button
                        key={u._id}
                        disabled={sendingJobTo === u._id}
                        onClick={() => sendJobToUser(u)}
                        className="w-full text-left flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-60"
                      >
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center overflow-hidden flex-shrink-0">
                          {u.profilePicture ? (
                            <img
                              src={u.profilePicture}
                              alt={u.fullName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <FiUser className="h-4 w-4 text-white" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {u.fullName}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {u.headline || u.email}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-blue-600">
                          {sendingJobTo === u._id ? "Sending…" : "Send"}
                        </span>
                      </button>
                    ))
                  )
                ) : shareConversations.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-8">
                    No recent chats. Search above to find someone to share with.
                  </p>
                ) : (
                  shareConversations.map((convo) => {
                    const other = convo.participants?.find(
                      (p) => p._id !== currentUserId
                    );
                    if (!other) return null;
                    return (
                      <button
                        key={convo._id}
                        disabled={sendingJobTo === other._id}
                        onClick={() => sendJobToUser(other)}
                        className="w-full text-left flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-60"
                      >
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center overflow-hidden flex-shrink-0">
                          {other.profilePicture ? (
                            <img
                              src={other.profilePicture}
                              alt={other.fullName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <FiUser className="h-4 w-4 text-white" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {other.fullName || "Unknown"}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {other.headline || other.email}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-blue-600">
                          {sendingJobTo === other._id ? "Sending…" : "Send"}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/60 text-xs text-slate-500">
              The recipient will get the job title, company, salary, location, description and link in their chat.
            </div>
          </div>
        </div>
      )}

      {/* ── Floating Chat Popup ─────────────────────────────── */}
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
}

/* ── Helpers ─────────────────────────────────────────────── */

function Chip({ icon, text }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200/60">
      <span className="[&>svg]:h-3.5 [&>svg]:w-3.5 text-slate-500">{icon}</span>
      {text}
    </span>
  );
}

function FactCard({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="h-9 w-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center flex-shrink-0 [&>svg]:h-4 [&>svg]:w-4">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
          {label}
        </p>
        <p className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
          {value}
        </p>
      </div>
    </div>
  );
}

function SectionCard({ icon, title, accent = "text-slate-700", children }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-6">
      <div className="flex items-center gap-2.5 mb-5">
        <span
          className={`h-8 w-8 rounded-lg bg-slate-50 flex items-center justify-center ${accent} [&>svg]:h-4 [&>svg]:w-4`}
        >
          {icon}
        </span>
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      </div>
      {children}
    </section>
  );
}

function ShareItem({ children }) {
  return <div>{children}</div>;
}