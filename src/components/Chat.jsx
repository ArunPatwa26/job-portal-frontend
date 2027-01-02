import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import {
  FiSearch,
  FiSend,
  FiArrowLeft,
  FiUser,
  FiMessageCircle,
  FiX,
  FiCheck,
  FiCheckCircle,
  FiPaperclip,
  FiFileText,
  FiDownload,
  FiSmile,
  FiUploadCloud,
  FiMaximize2,
  FiMinimize2,
  FiImage,
  FiMail,
  FiMapPin,
  FiBriefcase,
  FiAward,
  FiEdit3,
  FiMoreVertical,
} from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../config/config";
import { socket } from "../config/socket";
import {
  getOrCreateConversation,
  getConversations,
  getMessages,
  sendMessage,
  markAsRead,
  searchUsers as searchUsersApi,
  uploadChatFile,
} from "../services/chatApi";
import { formatDistanceToNow, isToday, isYesterday, format } from "date-fns";

/* ── Full emoji picker (categorized) ─────────────────────── */
const EMOJI_GROUPS = {
  Smileys: ["😀","😃","😄","😁","😆","😅","🤣","😂","🙂","🙃","😉","😊","😇","🥰","😍","🤩","😘","😗","😚","😙","🥲","😋","😛","😜","🤪","😝","🤗","🤭","🤫","🤔"],
  Gestures: ["👍","👎","👌","✌️","🤞","🤟","🤘","🤙","👈","👉","👆","👇","☝️","✋","🤚","🖐️","🖖","👋","🤝","🙏","💪","👏","🙌","👐","🤲"],
  Hearts: ["❤️","🧡","💛","💚","💙","💜","🖤","🤍","🤎","💔","❣️","💕","💞","💓","💗","💖","💘","💝"],
  Work: ["💼","🖥️","⌨️","🖱️","📱","☎️","📞","📧","📨","📩","📤","📥","📁","📂","🗂️","📅","📆","📊","📈","📉","💡","🏆","🎯","🚀","⚡","🔥","✨","🌟","⭐","🏅"],
  Celebration: ["🎉","🎊","🎈","🎁","🎂","🍾","🥳","🎓","🎇","🎆"],
};

/* ── Chat wallpaper presets ──────────────────────────────── */
const WALLPAPERS = [
  { id: "default", name: "Default", style: "bg-slate-50" },
  { id: "dots", name: "Dots", style: "bg-slate-100", pattern: "radial-gradient(#cbd5e1 1px, transparent 1px)", size: "18px 18px" },
  { id: "grid", name: "Grid", style: "bg-slate-50", pattern: "linear-gradient(#e2e8f0 1px, transparent 1px), linear-gradient(90deg, #e2e8f0 1px, transparent 1px)", size: "24px 24px" },
  { id: "mist", name: "Mist", style: "bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50" },
  { id: "sunset", name: "Sunset", style: "bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50" },
  { id: "ocean", name: "Ocean", style: "bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50" },
  { id: "forest", name: "Forest", style: "bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50" },
  { id: "lavender", name: "Lavender", style: "bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50" },
  { id: "dark", name: "Dark", style: "bg-slate-900" },
];

const getWallpaperStyle = (wallpaperId) => {
  const wp = WALLPAPERS.find((w) => w.id === wallpaperId) || WALLPAPERS[0];
  const style = {};
  if (wp.pattern) {
    style.backgroundImage = wp.pattern;
    style.backgroundSize = wp.size || "auto";
  }
  return { className: wp.className || wp.style, style, isDark: wp.id === "dark" };
};

export default function Chat({
  mode = "page", // "page" | "popup"
  initialUserId = null,
  initialConversationId = null,
  onClose = null,
  className = "",
}) {
  const params = useParams();
  const navigate = useNavigate();
  const currentUserId = localStorage.getItem("jobuserId");

  const paramConvoId = initialConversationId || params.conversationId || null;
  const paramUserId = initialUserId || params.userId || null;

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [showNewChat, setShowNewChat] = useState(false);

  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const [pendingFile, setPendingFile] = useState(null);
  const [pendingPreview, setPendingPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [showEmojiBar, setShowEmojiBar] = useState(false);
  const [emojiTab, setEmojiTab] = useState("Smileys");

  const [lightboxUrl, setLightboxUrl] = useState(null);

  // Fullscreen / popup state
  const [isFullscreen, setIsFullscreen] = useState(mode === "page");

  // In-chat profile view state
  const [showProfile, setShowProfile] = useState(false);
  const [profileUser, setProfileUser] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Wallpaper state (persisted per user)
  const [wallpaper, setWallpaper] = useState("default");
  const [showWallpaperPicker, setShowWallpaperPicker] = useState(false);

  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const searchDebounceRef = useRef(null);
  const searchReqIdRef = useRef(0);
  const fileInputRef = useRef(null);
  const searchInputRef = useRef(null);

  // Load saved wallpaper
  useEffect(() => {
    if (!currentUserId) return;
    const saved = localStorage.getItem(`chatWallpaper:${currentUserId}`);
    if (saved && WALLPAPERS.some((w) => w.id === saved)) {
      setWallpaper(saved);
    }
  }, [currentUserId]);

  const handleSetWallpaper = (id) => {
    setWallpaper(id);
    if (currentUserId) {
      localStorage.setItem(`chatWallpaper:${currentUserId}`, id);
    }
    toast.success("Wallpaper updated");
    setShowWallpaperPicker(false);
  };

  // Body scroll lock for modal & profile drawer
  useEffect(() => {
    if (showNewChat || showProfile || showWallpaperPicker) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [showNewChat, showProfile, showWallpaperPicker]);

  // Focus search without scroll
  useEffect(() => {
    if (showNewChat && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus({ preventScroll: true });
      }, 50);
    }
  }, [showNewChat]);

  useEffect(() => {
    if (!currentUserId) {
      if (mode === "page") {
        toast.error("Please login to chat");
        navigate("/auth?type=login");
      }
    }
  }, [currentUserId, navigate, mode]);

  // Socket connect + register
  useEffect(() => {
    if (!currentUserId) return;
    if (!socket.connected) socket.connect();
    socket.emit("register", currentUserId);

    const onOnlineUsers = (list) => setOnlineUsers(list || []);
    socket.on("onlineUsers", onOnlineUsers);

    return () => {
      socket.off("onlineUsers", onOnlineUsers);
    };
  }, [currentUserId]);

  const loadConversations = async (silent = false) => {
    try {
      if (!silent) setLoadingConvos(true);
      const res = await getConversations(currentUserId);
      setConversations(res.data || []);
    } catch (err) {
      console.error("loadConversations:", err);
    } finally {
      if (!silent) setLoadingConvos(false);
    }
  };

  useEffect(() => {
    if (currentUserId) loadConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId]);

  // Open from params / props
  useEffect(() => {
    if (!currentUserId) return;
    let cancelled = false;

    const init = async () => {
      if (paramConvoId) {
        setLoadingMessages(true);
        setMobileShowChat(true);
        try {
          const [msgRes, convoRes] = await Promise.all([
            getMessages(paramConvoId),
            getConversations(currentUserId),
          ]);
          if (cancelled) return;
          setMessages(msgRes.data || []);
          const list = convoRes.data || [];
          setConversations(list);
          const convo = list.find((c) => c._id === paramConvoId);
          if (convo) setActiveConversation(convo);
          await markAsRead(paramConvoId, currentUserId);
          socket.emit("markRead", {
            conversationId: paramConvoId,
            userId: currentUserId,
          });
        } catch (err) {
          console.error(err);
        } finally {
          if (!cancelled) setLoadingMessages(false);
        }
        return;
      }

      if (paramUserId) {
        try {
          const res = await getOrCreateConversation(currentUserId, paramUserId);
          if (cancelled) return;
          setActiveConversation(res.data);
          setMobileShowChat(true);
          const msgRes = await getMessages(res.data._id);
          if (cancelled) return;
          setMessages(msgRes.data || []);
          await markAsRead(res.data._id, currentUserId);
          loadConversations(true);
        } catch (err) {
          console.error(err);
          toast.error("Could not start conversation");
        }
      }
    };

    if (paramConvoId || paramUserId) init();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramConvoId, paramUserId, currentUserId]);

  // Room join + live listeners
  useEffect(() => {
    if (!activeConversation?._id) return;
    const convoId = activeConversation._id;
    socket.emit("joinConversation", convoId);

    const onNewMessage = (msg) => {
      if (msg.conversationId === convoId) {
        setMessages((prev) =>
          prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]
        );
        scrollToBottom();
        if (msg.sender?._id !== currentUserId) {
          markAsRead(convoId, currentUserId);
          socket.emit("markRead", {
            conversationId: convoId,
            userId: currentUserId,
          });
        }
      }
      loadConversations(true);
    };

    const onTyping = ({ conversationId, userId, isTyping }) => {
      if (conversationId !== convoId) return;
      if (userId === currentUserId) return;
      setTypingUser(isTyping ? userId : null);
    };

    socket.on("newMessage", onNewMessage);
    socket.on("typing", onTyping);

    return () => {
      socket.emit("leaveConversation", convoId);
      socket.off("newMessage", onNewMessage);
      socket.off("typing", onTyping);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConversation?._id, currentUserId]);

  const scrollToBottom = (instant = false) => {
    setTimeout(() => {
      const el = messagesContainerRef.current;
      if (!el) return;
      el.scrollTo({
        top: el.scrollHeight,
        behavior: instant ? "auto" : "smooth",
      });
    }, 30);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if ((!text.trim() && !pendingFile) || !activeConversation?._id) return;

    const content = text.trim();
    setText("");
    let attachmentPayload = null;

    try {
      if (pendingFile) {
        setUploading(true);
        const uploadRes = await uploadChatFile(pendingFile);
        attachmentPayload = uploadRes.data;
      }

      const res = await sendMessage(
        activeConversation._id,
        currentUserId,
        content,
        attachmentPayload
      );
      const savedMsg = res.data;
      setMessages((prev) =>
        prev.some((m) => m._id === savedMsg._id) ? prev : [...prev, savedMsg]
      );
      socket.emit("sendMessage", {
        conversationId: activeConversation._id,
        message: savedMsg,
      });
      loadConversations(true);

      setPendingFile(null);
      if (pendingPreview?.url) URL.revokeObjectURL(pendingPreview.url);
      setPendingPreview(null);
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Message failed to send");
      setText(content);
    } finally {
      setUploading(false);
    }
  };

  const handleTyping = (value) => {
    setText(value);
    if (!activeConversation?._id) return;
    socket.emit("typing", {
      conversationId: activeConversation._id,
      userId: currentUserId,
      isTyping: true,
    });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("typing", {
        conversationId: activeConversation._id,
        userId: currentUserId,
        isTyping: false,
      });
    }, 1500);
  };

  const openConversation = async (convo) => {
    setActiveConversation(convo);
    setShowNewChat(false);
    setShowProfile(false);
    setMobileShowChat(true);
    setLoadingMessages(true);
    try {
      const res = await getMessages(convo._id);
      setMessages(res.data || []);
      await markAsRead(convo._id, currentUserId);
      socket.emit("markRead", {
        conversationId: convo._id,
        userId: currentUserId,
      });
      loadConversations(true);
      scrollToBottom(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleSearchUsers = (q) => {
    setSearchQuery(q);
    setSearchError(null);
    clearTimeout(searchDebounceRef.current);

    if (!q.trim()) {
      setSearchResults([]);
      setSearchingUsers(false);
      return;
    }

    setSearchingUsers(true);
    searchDebounceRef.current = setTimeout(async () => {
      const reqId = ++searchReqIdRef.current;
      try {
        const res = await searchUsersApi(q, currentUserId);
        if (reqId !== searchReqIdRef.current) return;
        setSearchResults(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (reqId !== searchReqIdRef.current) return;
        setSearchResults([]);
        setSearchError(err?.response?.data?.message || "Search failed");
      } finally {
        if (reqId === searchReqIdRef.current) setSearchingUsers(false);
      }
    }, 300);
  };

  useEffect(() => {
    return () => {
      clearTimeout(searchDebounceRef.current);
      if (pendingPreview?.url) URL.revokeObjectURL(pendingPreview.url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startConversationWithUser = async (user) => {
    try {
      const res = await getOrCreateConversation(currentUserId, user._id);
      const convo = res.data;
      setActiveConversation(convo);
      setShowNewChat(false);
      setSearchQuery("");
      setSearchResults([]);
      setSearchError(null);
      setMobileShowChat(true);
      const msgRes = await getMessages(convo._id);
      setMessages(msgRes.data || []);
      await markAsRead(convo._id, currentUserId);
      loadConversations(true);
      scrollToBottom(true);
    } catch (err) {
      console.error(err);
      toast.error("Could not start conversation");
    }
  };

  const handleFilePick = (file) => {
    if (!file) return;
    const MAX = 50 * 1024 * 1024;
    if (file.size > MAX) {
      toast.error("File is too large (max 50MB)");
      return;
    }
    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");

    setPendingFile(file);
    if (isImage || isVideo) {
      setPendingPreview({
        url: URL.createObjectURL(file),
        type: isImage ? "image" : "video",
      });
    } else {
      setPendingPreview(null);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFilePick(file);
  };

  const clearPendingFile = () => {
    if (pendingPreview?.url) URL.revokeObjectURL(pendingPreview.url);
    setPendingFile(null);
    setPendingPreview(null);
  };

  const getOtherParticipant = (convo) =>
    convo?.participants?.find((p) => p._id !== currentUserId);

  const formatDateLabel = (dateStr) => {
    const d = new Date(dateStr);
    if (isToday(d)) return "Today";
    if (isYesterday(d)) return "Yesterday";
    return format(d, "MMM d, yyyy");
  };

  const insertEmoji = (emoji) => {
    handleTyping(text + emoji);
  };

  // ── Open in-chat user profile panel ──
  const openUserProfile = async (user) => {
    if (!user?._id) return;
    setProfileUser(user);
    setShowProfile(true);
    setProfileLoading(true);
    try {
      const res = await axios.get(
        `${config.API_BASE_URL}api/users/${user._id}`
      );
      if (res.data) setProfileUser(res.data);
    } catch (err) {
      // keep the light participant object if full fetch fails
      console.error("Failed to load user profile:", err);
    } finally {
      setProfileLoading(false);
    }
  };

  if (!currentUserId) return null;

  const wp = getWallpaperStyle(wallpaper);
  const otherParticipant = getOtherParticipant(activeConversation);

  /* ── Container class depends on mode/fullscreen ── */
  const containerClasses =
    mode === "popup"
      ? isFullscreen
        ? "fixed inset-0 z-[70] bg-white"
        : "w-full h-[600px] max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
      : "min-h-screen bg-[#F1F5F9] text-[#0F172A]";

  const innerWrapperClass =
    mode === "popup"
      ? isFullscreen
        ? "w-full h-full flex flex-col"
        : "w-full h-full flex flex-col"
      : "max-w-[1280px] mx-auto px-3 sm:px-6 py-4";

  return (
    <div className={containerClasses}>
      <ToastContainer position="top-right" autoClose={3000} />

      <div className={innerWrapperClass}>
        <div
          className={`bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex relative ${
            mode === "popup"
              ? "h-full rounded-none border-0 shadow-none"
              : "h-[calc(100vh-100px)]"
          } ${className}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setDragActive(false);
          }}
          onDrop={handleDrop}
        >
          {dragActive && (
            <div className="absolute inset-0 z-40 bg-blue-600/10 backdrop-blur-sm border-2 border-dashed border-blue-600 rounded-2xl flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <FiUploadCloud className="h-10 w-10 text-blue-600 mx-auto mb-2" />
                <p className="text-sm font-semibold text-blue-900">
                  Drop file to attach
                </p>
                <p className="text-xs text-blue-700 mt-1">
                  Images, videos, PDFs up to 50MB
                </p>
              </div>
            </div>
          )}

          {/* ── Sidebar ─────────────────────────────────────── */}
          <aside
            className={`w-full sm:w-[300px] border-r border-slate-200 flex flex-col flex-shrink-0 bg-slate-50/60 ${
              mobileShowChat ? "hidden sm:flex" : "flex"
            }`}
          >
            <div className="h-[60px] px-4 border-b border-slate-200 flex items-center justify-between bg-white flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center">
                  <FiMessageCircle className="h-4 w-4 text-blue-600" />
                </div>
                <h1 className="text-[15px] font-semibold text-slate-900">
                  Messages
                </h1>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setShowNewChat(true)}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-sm transition-all"
                >
                  + New
                </button>
                {mode === "popup" && onClose && (
                  <button
                    onClick={onClose}
                    className="h-8 w-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center"
                    title="Close chat"
                  >
                    <FiX className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {loadingConvos ? (
                <div className="p-3 space-y-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-16 rounded-xl bg-white animate-pulse border border-slate-100"
                    />
                  ))}
                </div>
              ) : conversations.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="h-14 w-14 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-3">
                    <FiMessageCircle className="h-7 w-7 text-blue-600" />
                  </div>
                  <p className="text-xs text-slate-500">
                    No conversations yet
                  </p>
                  <button
                    onClick={() => setShowNewChat(true)}
                    className="mt-3 text-xs text-blue-600 font-semibold hover:underline"
                  >
                    Start a chat →
                  </button>
                </div>
              ) : (
                <div>
                  {conversations.map((convo) => {
                    const other = getOtherParticipant(convo);
                    const unread =
                      (convo.unreadCounts &&
                        (convo.unreadCounts[currentUserId] ||
                          convo.unreadCounts[currentUserId.toString()])) ||
                      0;
                    const isOnline = onlineUsers.includes(other?._id);
                    const isActive = activeConversation?._id === convo._id;
                    const preview = convo.lastMessage?.attachment?.type
                      ? convo.lastMessage.attachment.type === "image"
                        ? "📷 Photo"
                        : convo.lastMessage.attachment.type === "video"
                        ? "🎥 Video"
                        : "📎 File"
                      : convo.lastMessage?.text || "No messages yet";

                    return (
                      <button
                        key={convo._id}
                        onClick={() => openConversation(convo)}
                        className={`w-full text-left px-4 py-3 border-b border-slate-100 transition-colors flex items-center gap-3 relative ${
                          isActive ? "bg-blue-50/70" : "hover:bg-white"
                        }`}
                      >
                        {isActive && (
                          <span className="absolute left-0 top-1/2 -translate-y-1/2 h-9 w-[3px] rounded-r bg-blue-600" />
                        )}
                        <div className="relative flex-shrink-0">
                          <div className="h-11 w-11 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center overflow-hidden ring-2 ring-white shadow-sm">
                            {other?.profilePicture ? (
                              <img
                                src={other.profilePicture}
                                alt={other.fullName}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <FiUser className="h-5 w-5 text-white" />
                            )}
                          </div>
                          {isOnline && (
                            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {other?.fullName || "Unknown"}
                            </p>
                            {convo.lastMessage?.createdAt && (
                              <span className="text-[10px] text-slate-400 whitespace-nowrap">
                                {formatDistanceToNow(
                                  new Date(convo.lastMessage.createdAt),
                                  { addSuffix: false }
                                )}
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-xs truncate mt-0.5 ${
                              unread > 0
                                ? "text-slate-900 font-medium"
                                : "text-slate-500"
                            }`}
                          >
                            {preview}
                          </p>
                        </div>
                        {unread > 0 && (
                          <span className="flex-shrink-0 h-5 min-w-5 px-1.5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                            {unread}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>

          {/* ── Chat area ───────────────────────────────────── */}
          <section
            className={`flex-1 flex-col min-w-0 bg-white ${
              mobileShowChat ? "flex" : "hidden sm:flex"
            }`}
          >
            {activeConversation ? (
              <>
                {/* Header */}
                <div className="h-[60px] px-4 sm:px-5 border-b border-slate-200 flex items-center justify-between bg-white flex-shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => setMobileShowChat(false)}
                      className="sm:hidden text-slate-500 hover:text-slate-900 p-1.5 rounded-lg hover:bg-slate-100"
                    >
                      <FiArrowLeft className="h-5 w-5" />
                    </button>

                    {/* Clickable avatar + name → open profile panel */}
                    <button
                      onClick={() => openUserProfile(otherParticipant)}
                      className="flex items-center gap-3 min-w-0 text-left hover:bg-slate-50 rounded-lg px-1.5 py-1 -ml-1.5 transition-colors"
                      title="View profile"
                    >
                      <div className="relative flex-shrink-0">
                        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center overflow-hidden">
                          {otherParticipant?.profilePicture ? (
                            <img
                              src={otherParticipant.profilePicture}
                              alt={otherParticipant.fullName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <FiUser className="h-4 w-4 text-white" />
                          )}
                        </div>
                        {onlineUsers.includes(otherParticipant?._id) && (
                          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {otherParticipant?.fullName || "Unknown"}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {typingUser === otherParticipant?._id ? (
                            <span className="text-blue-600 font-medium">
                              Typing…
                            </span>
                          ) : onlineUsers.includes(otherParticipant?._id) ? (
                            <span className="text-emerald-600">Online</span>
                          ) : (
                            otherParticipant?.headline ||
                            otherParticipant?.email ||
                            "Tap for profile"
                          )}
                        </p>
                      </div>
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Wallpaper picker */}
                    <button
                      onClick={() => setShowWallpaperPicker(true)}
                      className="h-9 w-9 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 flex items-center justify-center transition-colors"
                      title="Change wallpaper"
                    >
                      <FiImage className="h-4 w-4" />
                    </button>

                    {/* Fullscreen toggle (popup mode) */}
                    {mode === "popup" && (
                      <button
                        onClick={() => setIsFullscreen((v) => !v)}
                        className="h-9 w-9 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 flex items-center justify-center transition-colors"
                        title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                      >
                        {isFullscreen ? (
                          <FiMinimize2 className="h-4 w-4" />
                        ) : (
                          <FiMaximize2 className="h-4 w-4" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Messages */}
                <div
                  ref={messagesContainerRef}
                  className={`flex-1 overflow-y-auto px-5 py-5 space-y-1 ${wp.className}`}
                  style={wp.style}
                >
                  {loadingMessages ? (
                    <div
                      className={`text-center text-xs py-8 ${
                        wp.isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      Loading messages…
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full py-12">
                      <div className="h-16 w-16 rounded-2xl bg-blue-50 flex items-center justify-center mb-3">
                        <FiMessageCircle className="h-8 w-8 text-blue-600" />
                      </div>
                      <p
                        className={`text-sm font-semibold ${
                          wp.isDark ? "text-white" : "text-slate-900"
                        }`}
                      >
                        Start the conversation
                      </p>
                      <p
                        className={`text-xs mt-1 ${
                          wp.isDark ? "text-slate-400" : "text-slate-500"
                        }`}
                      >
                        Say hello 👋 or share a file
                      </p>
                    </div>
                  ) : (
                    messages.map((msg, idx) => {
                      const isMine = msg.sender?._id === currentUserId;
                      const isRead =
                        msg.readBy?.length > 0 &&
                        msg.readBy.some((id) => id !== currentUserId);
                      const prev = messages[idx - 1];
                      const showDateSep =
                        !prev ||
                        formatDateLabel(prev.createdAt) !==
                          formatDateLabel(msg.createdAt);

                      return (
                        <React.Fragment key={msg._id}>
                          {showDateSep && (
                            <div className="flex items-center justify-center my-4">
                              <span
                                className={`px-3 py-1 rounded-full border text-[10px] font-semibold uppercase tracking-wider ${
                                  wp.isDark
                                    ? "bg-slate-800 border-slate-700 text-slate-300"
                                    : "bg-white border-slate-200 text-slate-500"
                                }`}
                              >
                                {formatDateLabel(msg.createdAt)}
                              </span>
                            </div>
                          )}
                          <div
                            className={`flex py-0.5 ${
                              isMine ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[78%] sm:max-w-[68%] rounded-2xl text-sm leading-relaxed ${
                                isMine
                                  ? "bg-blue-600 text-white rounded-br-md"
                                  : wp.isDark
                                  ? "bg-slate-800 border border-slate-700 text-slate-100 rounded-bl-md shadow-sm"
                                  : "bg-white border border-slate-200 text-slate-900 rounded-bl-md shadow-sm"
                              }`}
                            >
                              {msg.attachment?.url && (
                                <div className="p-1.5">
                                  {msg.attachment.type === "image" ? (
                                    <div className="relative group">
                                      <img
                                        src={msg.attachment.url}
                                        alt={msg.attachment.name || "image"}
                                        className="rounded-xl max-h-72 w-full object-cover cursor-pointer"
                                        onClick={() =>
                                          setLightboxUrl(msg.attachment.url)
                                        }
                                      />
                                      <button
                                        onClick={() =>
                                          setLightboxUrl(msg.attachment.url)
                                        }
                                        className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                        title="View full size"
                                      >
                                        <FiMaximize2 className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  ) : msg.attachment.type === "video" ? (
                                    <video
                                      src={msg.attachment.url}
                                      controls
                                      playsInline
                                      className="rounded-xl max-h-72 w-full bg-black"
                                    />
                                  ) : (
                                    <a
                                      href={msg.attachment.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className={`flex items-center gap-3 p-3 rounded-xl transition-opacity hover:opacity-90 ${
                                        isMine
                                          ? "bg-white/15"
                                          : wp.isDark
                                          ? "bg-slate-700"
                                          : "bg-slate-50"
                                      }`}
                                    >
                                      <span
                                        className={`h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                          isMine
                                            ? "bg-white/20"
                                            : "bg-blue-50 text-blue-600"
                                        }`}
                                      >
                                        <FiFileText className="h-5 w-5" />
                                      </span>
                                      <div className="min-w-0 flex-1">
                                        <p
                                          className={`text-xs font-semibold truncate ${
                                            isMine
                                              ? "text-white"
                                              : wp.isDark
                                              ? "text-white"
                                              : "text-slate-900"
                                          }`}
                                        >
                                          {msg.attachment.name || "File"}
                                        </p>
                                        <p
                                          className={`text-[10px] ${
                                            isMine
                                              ? "text-blue-100"
                                              : wp.isDark
                                              ? "text-slate-400"
                                              : "text-slate-500"
                                          }`}
                                        >
                                          {msg.attachment.size
                                            ? `${(
                                                msg.attachment.size / 1024
                                              ).toFixed(1)} KB`
                                            : "Tap to open"}
                                        </p>
                                      </div>
                                      <FiDownload className="h-4 w-4 flex-shrink-0" />
                                    </a>
                                  )}
                                </div>
                              )}

                              {msg.text && (
                                <div className="px-3.5 pt-2 pb-1">
                                  <p className="whitespace-pre-wrap break-words">
                                    {msg.text}
                                  </p>
                                </div>
                              )}

                              <div
                                className={`flex items-center justify-end gap-1 text-[10px] px-3.5 pb-1.5 ${
                                  isMine
                                    ? "text-blue-100"
                                    : wp.isDark
                                    ? "text-slate-400"
                                    : "text-slate-400"
                                }`}
                              >
                                <span>
                                  {formatDistanceToNow(
                                    new Date(msg.createdAt),
                                    { addSuffix: true }
                                  )}
                                </span>
                                {isMine && (
                                  <span title={isRead ? "Read" : "Sent"}>
                                    {isRead ? (
                                      <FiCheckCircle className="h-2.5 w-2.5" />
                                    ) : (
                                      <FiCheck className="h-2.5 w-2.5" />
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input area */}
                <div className="border-t border-slate-200 bg-white flex-shrink-0">
                  {pendingFile && (
                    <div className="px-4 pt-3">
                      <div className="relative inline-flex items-center gap-3 p-2 pr-8 rounded-xl border border-slate-200 bg-slate-50 max-w-xs">
                        {pendingPreview?.type === "image" ? (
                          <img
                            src={pendingPreview.url}
                            alt="preview"
                            className="h-12 w-12 rounded-lg object-cover"
                          />
                        ) : pendingPreview?.type === "video" ? (
                          <video
                            src={pendingPreview.url}
                            className="h-12 w-12 rounded-lg object-cover bg-black"
                            muted
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                            <FiFileText className="h-5 w-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate max-w-[160px]">
                            {pendingFile.name}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {(pendingFile.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={clearPendingFile}
                          className="absolute top-1.5 right-1.5 h-5 w-5 rounded-full bg-slate-900/70 text-white flex items-center justify-center hover:bg-slate-900"
                        >
                          <FiX className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  )}

                  {showEmojiBar && (
                    <div className="px-4 pt-3 border-b border-slate-100">
                      <div className="flex gap-1 mb-2 overflow-x-auto">
                        {Object.keys(EMOJI_GROUPS).map((group) => (
                          <button
                            key={group}
                            type="button"
                            onClick={() => setEmojiTab(group)}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition-colors ${
                              emojiTab === group
                                ? "bg-blue-600 text-white"
                                : "text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            {group}
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-10 gap-1 max-h-36 overflow-y-auto pb-3">
                        {EMOJI_GROUPS[emojiTab].map((em, i) => (
                          <button
                            key={`${em}-${i}`}
                            type="button"
                            onClick={() => insertEmoji(em)}
                            className="h-8 w-8 rounded-lg hover:bg-slate-100 text-lg flex items-center justify-center transition-colors"
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <form
                    onSubmit={handleSend}
                    className="p-3 flex items-center gap-2"
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={(e) =>
                        handleFilePick(e.target.files?.[0] || null)
                      }
                      className="hidden"
                      accept="image/*,video/*,.pdf,.doc,.docx,.zip,.txt,.ppt,.pptx,.xls,.xlsx"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="h-10 w-10 rounded-full flex items-center justify-center text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors flex-shrink-0"
                      title="Attach file"
                    >
                      <FiPaperclip className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowEmojiBar((v) => !v)}
                      className={`h-10 w-10 rounded-full flex items-center justify-center transition-colors flex-shrink-0 ${
                        showEmojiBar
                          ? "text-blue-600 bg-blue-50"
                          : "text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                      }`}
                      title="Emojis"
                    >
                      <FiSmile className="h-5 w-5" />
                    </button>

                    <div className="flex-1">
                      <input
                        type="text"
                        value={text}
                        onChange={(e) => handleTyping(e.target.value)}
                        placeholder="Type a message…"
                        className="w-full border border-slate-200 bg-slate-50 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/15 focus:border-blue-500 transition-all"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={uploading || (!text.trim() && !pendingFile)}
                      className={`h-10 w-10 rounded-full flex items-center justify-center transition-all flex-shrink-0 ${
                        uploading
                          ? "bg-blue-500 text-white"
                          : text.trim() || pendingFile
                          ? "bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/25"
                          : "bg-slate-100 text-slate-400 cursor-not-allowed"
                      }`}
                    >
                      {uploading ? (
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
                      ) : (
                        <FiSend className="h-4 w-4" />
                      )}
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center bg-slate-50/50">
                <div className="text-center max-w-xs">
                  <div className="h-16 w-16 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-4">
                    <FiMessageCircle className="h-8 w-8 text-blue-600" />
                  </div>
                  <p className="text-base font-semibold text-slate-900">
                    Your messages
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Select a conversation or start a new chat to connect with
                    professionals.
                  </p>
                  <button
                    onClick={() => setShowNewChat(true)}
                    className="mt-4 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-sm"
                  >
                    Start a new chat
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* ── In-chat User Profile Panel ── */}
      {showProfile && profileUser && (
        <div
          className="fixed inset-0 z-[55] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowProfile(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cover */}
            <div className="h-24 bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 relative">
              <button
                onClick={() => setShowProfile(false)}
                className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 text-white text-xs font-medium hover:bg-white/30 backdrop-blur transition-colors"
              >
                <FiArrowLeft className="h-3.5 w-3.5" /> Back
              </button>
              <button
                onClick={() => setShowProfile(false)}
                className="absolute top-3 right-3 h-8 w-8 rounded-lg bg-white/20 text-white hover:bg-white/30 backdrop-blur flex items-center justify-center transition-colors"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>

            <div className="px-6 pb-6 -mt-12">
              <div className="h-20 w-20 rounded-2xl ring-4 ring-white bg-slate-900 flex items-center justify-center overflow-hidden shadow-lg">
                {profileUser.profilePicture ? (
                  <img
                    src={profileUser.profilePicture}
                    alt={profileUser.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <FiUser className="h-8 w-8 text-white" />
                )}
              </div>

              <h2 className="mt-4 text-xl font-semibold text-slate-900">
                {profileUser.fullName || "User"}
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                {profileUser.headline ||
                  profileUser.role ||
                  profileUser.profile?.bio ||
                  "Professional"}
              </p>

              <div className="mt-4 space-y-2 text-sm text-slate-600">
                {profileUser.email && (
                  <div className="flex items-center gap-2">
                    <FiMail className="h-4 w-4 text-slate-400" />
                    <span className="truncate">{profileUser.email}</span>
                  </div>
                )}
                {profileUser.location && (
                  <div className="flex items-center gap-2">
                    <FiMapPin className="h-4 w-4 text-slate-400" />
                    <span className="truncate">{profileUser.location}</span>
                  </div>
                )}
                {profileUser.role && (
                  <div className="flex items-center gap-2">
                    <FiBriefcase className="h-4 w-4 text-slate-400" />
                    <span className="capitalize">{profileUser.role}</span>
                  </div>
                )}
              </div>

              {/* Skills */}
              {profileUser.skills?.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                    <FiAward className="h-3 w-3" /> Skills
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {profileUser.skills.map((s, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Bio */}
              {(profileUser.bio || profileUser.profile?.bio) && (
                <div className="mt-5">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    About
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {profileUser.bio || profileUser.profile?.bio}
                  </p>
                </div>
              )}

              <div className="mt-6 flex gap-2">
                <Link
                  to={`/user/${profileUser._id}`}
                  className="flex-1 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold text-center hover:bg-slate-800 transition-colors"
                  onClick={() => setShowProfile(false)}
                >
                  View full profile
                </Link>
                <button
                  onClick={() => setShowProfile(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-medium hover:bg-slate-200 transition-colors"
                >
                  Back to chat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── New Chat Modal ── */}
      {showNewChat && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          onClick={() => setShowNewChat(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                New conversation
              </h2>
              <button
                onClick={() => setShowNewChat(false)}
                className="text-slate-400 hover:text-slate-900 p-1.5 rounded-lg hover:bg-slate-100"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>

            <div className="relative mb-3">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchUsers(e.target.value)}
                placeholder="Search by name, email or headline…"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white border border-slate-200 focus:border-blue-500 transition-all"
              />
            </div>

            <div className="max-h-72 overflow-y-auto -mx-1">
              {searchingUsers ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  Searching…
                </p>
              ) : searchError ? (
                <p className="text-xs text-red-500 text-center py-6 px-4">
                  {searchError}
                </p>
              ) : searchQuery.trim() && searchResults.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  No users found
                </p>
              ) : (
                searchResults.map((user) => (
                  <button
                    key={user._id}
                    onClick={() => startConversationWithUser(user)}
                    className="w-full text-left flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {user.profilePicture ? (
                        <img
                          src={user.profilePicture}
                          alt={user.fullName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <FiUser className="h-4 w-4 text-white" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {user.fullName}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {user.headline || user.email}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Wallpaper Picker ── */}
      {showWallpaperPicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          onClick={() => setShowWallpaperPicker(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                Chat wallpaper
              </h2>
              <button
                onClick={() => setShowWallpaperPicker(false)}
                className="text-slate-400 hover:text-slate-900 p-1.5 rounded-lg hover:bg-slate-100"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {WALLPAPERS.map((w) => {
                const preview = getWallpaperStyle(w.id);
                const isActive = wallpaper === w.id;
                return (
                  <button
                    key={w.id}
                    onClick={() => handleSetWallpaper(w.id)}
                    className={`relative h-20 rounded-xl overflow-hidden border-2 transition-all ${
                      isActive
                        ? "border-blue-600 ring-2 ring-blue-500/20"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                    style={preview.style}
                  >
                    <div
                      className={`absolute inset-0 ${preview.className}`}
                      style={preview.style}
                    />
                    <span
                      className={`absolute bottom-1.5 left-2 text-[10px] font-semibold ${
                        preview.isDark ? "text-white" : "text-slate-700"
                      }`}
                    >
                      {w.name}
                    </span>
                    {isActive && (
                      <span className="absolute top-1.5 right-1.5 h-5 w-5 rounded-full bg-blue-600 text-white flex items-center justify-center">
                        <FiCheck className="h-3 w-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── Image Lightbox ── */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            onClick={() => setLightboxUrl(null)}
            className="absolute top-4 right-4 text-white/90 hover:text-white p-2 rounded-lg hover:bg-white/10"
          >
            <FiX className="h-6 w-6" />
          </button>
          <img
            src={lightboxUrl}
            alt="Full size"
            className="max-w-full max-h-full object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}