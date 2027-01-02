import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import {
  FiUsers,
  FiUserPlus,
  FiUserCheck,
  FiUserX,
  FiSearch,
  FiMessageCircle,
  FiCheck,
  FiX,
  FiClock,
  FiEye,
} from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../config/config";
import Chat from "./Chat";
import {
  getUserById,
  sendConnectionRequest,
  respondConnectionRequest,
  removeConnection,
  toggleFollow,
} from "../services/userApi";

/* ── Safe array extractor ────────────────────────────────── */
const extractArray = (payload, key) => {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload[key])) return payload[key];
  return [];
};

export default function Network() {
  const navigate = useNavigate();
  const currentUserId = localStorage.getItem("jobuserId");

  const [me, setMe] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("requests");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState(null);

  // Chat popup
  const [chatOpen, setChatOpen] = useState(false);
  const [chatUser, setChatUser] = useState(null);

  /* ── Load data ─────────────────────────────────────────── */
  const loadAll = async () => {
    if (!currentUserId) return;
    try {
      setLoading(true);

      const [meRes, usersRes] = await Promise.all([
        getUserById(currentUserId),
        axios.get(`${config.API_BASE_URL}api/users/`),
      ]);

      setMe(meRes.data);
      setAllUsers(extractArray(usersRes.data, "users"));
    } catch (err) {
      console.error("Network load error:", err);
      toast.error("Failed to load your network");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId]);

  /* ── Derived lists ─────────────────────────────────────── */
  const lists = useMemo(() => {
    if (!me) {
      return {
        pendingIncoming: [],
        pendingOutgoing: [],
        connections: [],
        followers: [],
        following: [],
        suggestions: [],
      };
    }

    const reqs = extractArray(me.connectionRequests, "connectionRequests");
    const pendingIncoming = reqs.filter((r) => r.status === "pending");

    const connections = extractArray(me.connections, "connections");
    const followers = extractArray(me.followers, "followers");
    const following = extractArray(me.following, "following");

    const pendingOutgoing = allUsers.filter((u) => {
      const theirReqs = extractArray(u.connectionRequests, "connectionRequests");
      return theirReqs.some(
        (r) => r.from === currentUserId && r.status === "pending"
      );
    });

    const userIdSet = new Set([
      currentUserId,
      ...connections.map((u) => u._id || u),
      ...followers.map((u) => u._id || u),
      ...following.map((u) => u._id || u),
      ...pendingIncoming.map((r) => r.from?._id || r.from),
      ...pendingOutgoing.map((u) => u._id),
    ]);

    const suggestions = allUsers
      .filter((u) => !userIdSet.has(u._id))
      .filter((u) => u.role !== "admin")
      .slice(0, 12);

    return {
      pendingIncoming,
      pendingOutgoing,
      connections,
      followers,
      following,
      suggestions,
    };
  }, [me, allUsers, currentUserId]);

  /* ── Filter the active tab by search ───────────────────── */
  const activeList = useMemo(() => {
    const q = search.trim().toLowerCase();
    const match = (u) => {
      if (!q) return true;
      return (
        u.fullName?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.headline?.toLowerCase().includes(q)
      );
    };

    switch (tab) {
      case "requests":
        return lists.pendingIncoming.filter((r) => match(r.from || {}));
      case "connections":
        return lists.connections.filter(match);
      case "followers":
        return lists.followers.filter(match);
      case "following":
        return lists.following.filter(match);
      case "suggestions":
        return lists.suggestions.filter(match);
      default:
        return [];
    }
  }, [tab, search, lists]);

  /* ── Actions ───────────────────────────────────────────── */
  const acceptRequest = async (requestId) => {
    setBusyId(requestId);
    try {
      await respondConnectionRequest(currentUserId, requestId, "accept");
      toast.success("Connection accepted");
      await loadAll();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Could not accept the request"
      );
    } finally {
      setBusyId(null);
    }
  };

  const rejectRequest = async (requestId) => {
    setBusyId(requestId);
    try {
      await respondConnectionRequest(currentUserId, requestId, "reject");
      toast.success("Request rejected");
      await loadAll();
    } catch {
      toast.error("Could not reject the request");
    } finally {
      setBusyId(null);
    }
  };

  const sendRequest = async (targetId) => {
    setBusyId(targetId);
    try {
      const res = await sendConnectionRequest(currentUserId, targetId);
      if (res.data.status === "accepted") {
        toast.success("You are now connected!");
      } else {
        toast.success("Request sent");
      }
      await loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send request");
    } finally {
      setBusyId(null);
    }
  };

  const removeConn = async (targetId) => {
    if (!window.confirm("Remove this connection?")) return;
    setBusyId(targetId);
    try {
      await removeConnection(currentUserId, targetId);
      toast.success("Connection removed");
      await loadAll();
    } catch {
      toast.error("Could not remove connection");
    } finally {
      setBusyId(null);
    }
  };

  const followToggle = async (targetId) => {
    setBusyId(targetId);
    try {
      const res = await toggleFollow(currentUserId, targetId);
      toast.success(res.data.message || "Updated");
      await loadAll();
    } catch {
      toast.error("Could not update follow");
    } finally {
      setBusyId(null);
    }
  };

  const openChat = (user) => {
    if (!user?._id) return;
    setChatUser(user._id);
    setChatOpen(true);
  };

  const isFollowing = (targetId) =>
    lists.following.some((f) => (f._id || f) === targetId);

  const isConnected = (targetId) =>
    lists.connections.some((c) => (c._id || c) === targetId);

  /* ── Tabs ──────────────────────────────────────────────── */
  const tabs = [
    {
      id: "requests",
      label: "Requests",
      icon: FiClock,
      count: lists.pendingIncoming.length,
    },
    {
      id: "connections",
      label: "Connections",
      icon: FiUsers,
      count: lists.connections.length,
    },
    {
      id: "followers",
      label: "Followers",
      icon: FiEye,
      count: lists.followers.length,
    },
    {
      id: "following",
      label: "Following",
      icon: FiUserPlus,
      count: lists.following.length,
    },
    {
      id: "suggestions",
      label: "Discover",
      icon: FiSearch,
      count: lists.suggestions.length,
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-[3px] border-slate-200 border-t-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
      <ToastContainer position="top-right" autoClose={3000} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Network
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
              Manage your connections
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              People you're connected with, follow, and might want to connect
              with.
            </p>
          </div>
        </div>

        {/* Search bar */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3 mb-4 flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search people by name, email, or headline…"
              className="w-full h-10 pl-10 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-sm placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-1.5 mb-5 flex items-center gap-1 overflow-x-auto">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        {tab === "requests" && (
          <>
            <RequestsList
              requests={activeList}
              busyId={busyId}
              onAccept={acceptRequest}
              onReject={rejectRequest}
            />

            {lists.pendingOutgoing.length > 0 && (
              <div className="mt-6 bg-white rounded-2xl border border-slate-200/80 p-4">
                <h3 className="text-sm font-semibold text-slate-900 mb-3">
                  Sent requests ({lists.pendingOutgoing.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {lists.pendingOutgoing.map((u) => (
                    <div
                      key={u._id}
                      className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-100"
                    >
                      <Avatar user={u} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {u.fullName}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {u.headline || u.email}
                        </p>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-medium">
                        Pending
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {tab === "connections" && (
          <PeopleGrid
            people={activeList}
            emptyTitle="No connections yet"
            emptyMessage="Start connecting with people to build your network."
            renderActions={(u) => (
              <>
                <ActionBtn
                  icon={<FiMessageCircle />}
                  label="Message"
                  onClick={() => openChat(u)}
                />
                <ActionBtn
                  icon={<FiUserX />}
                  label="Remove"
                  variant="danger"
                  busy={busyId === u._id}
                  onClick={() => removeConn(u._id)}
                />
              </>
            )}
          />
        )}

        {tab === "followers" && (
          <PeopleGrid
            people={activeList}
            emptyTitle="No followers yet"
            emptyMessage="Share posts to grow your followers."
            renderActions={(u) => (
              <>
                <ActionBtn
                  icon={<FiMessageCircle />}
                  label="Message"
                  onClick={() => openChat(u)}
                />
                <ActionBtn
                  icon={isFollowing(u._id) ? <FiUserCheck /> : <FiUserPlus />}
                  label={isFollowing(u._id) ? "Following" : "Follow back"}
                  onClick={() => followToggle(u._id)}
                />
              </>
            )}
          />
        )}

        {tab === "following" && (
          <PeopleGrid
            people={activeList}
            emptyTitle="You aren't following anyone"
            emptyMessage="Go to Discover and start following people."
            renderActions={(u) => (
              <>
                <ActionBtn
                  icon={<FiMessageCircle />}
                  label="Message"
                  onClick={() => openChat(u)}
                />
                <ActionBtn
                  icon={<FiUserCheck />}
                  label="Unfollow"
                  variant="ghost"
                  onClick={() => followToggle(u._id)}
                />
              </>
            )}
          />
        )}

        {tab === "suggestions" && (
          <PeopleGrid
            people={activeList}
            emptyTitle="No suggestions right now"
            emptyMessage="Check back later for people to connect with."
            renderActions={(u) => (
              <>
                <ActionBtn
                  icon={<FiMessageCircle />}
                  label="Message"
                  onClick={() => openChat(u)}
                />
                <ActionBtn
                  icon={isConnected(u._id) ? <FiUserCheck /> : <FiUserPlus />}
                  label={isConnected(u._id) ? "Connected" : "Connect"}
                  variant="primary"
                  busy={busyId === u._id}
                  disabled={isConnected(u._id)}
                  onClick={() => sendRequest(u._id)}
                />
              </>
            )}
          />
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
}

/* ── Requests list ───────────────────────────────────────── */
function RequestsList({ requests, busyId, onAccept, onReject }) {
  if (requests.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
          <FiClock className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">
          No pending requests
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          New connection requests will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100">
      {requests.map((r) => {
        const u = r.from || {};
        const requestId = r._id;
        return (
          <div
            key={requestId}
            className="p-4 flex items-center gap-4 hover:bg-slate-50/60 transition-colors"
          >
            <Avatar user={u} />
            <div className="min-w-0 flex-1">
              <Link
                to={`/user/${u._id}`}
                className="text-sm font-semibold text-slate-900 hover:text-blue-600 truncate block"
              >
                {u.fullName || "Unknown user"}
              </Link>
              <p className="text-xs text-slate-500 truncate">
                {u.headline || u.email || ""}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => onReject(requestId)}
                disabled={busyId === requestId}
                className="h-9 px-3 rounded-lg border border-slate-200 text-slate-700 text-xs font-medium hover:bg-slate-50 disabled:opacity-50 inline-flex items-center gap-1"
              >
                <FiX className="h-3.5 w-3.5" /> Ignore
              </button>
              <button
                onClick={() => onAccept(requestId)}
                disabled={busyId === requestId}
                className="h-9 px-3 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 disabled:opacity-50 inline-flex items-center gap-1"
              >
                <FiCheck className="h-3.5 w-3.5" /> Accept
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── People grid ─────────────────────────────────────────── */
function PeopleGrid({ people, emptyTitle, emptyMessage, renderActions }) {
  if (!people || people.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
          <FiUsers className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">
          {emptyTitle}
        </h3>
        <p className="text-sm text-slate-500 mt-1">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {people.map((u) => (
        <div
          key={u._id}
          className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col"
        >
          <div className="flex items-center gap-3 mb-3">
            <Avatar user={u} />
            <div className="min-w-0">
              <Link
                to={`/user/${u._id}`}
                className="text-sm font-semibold text-slate-900 hover:text-blue-600 truncate block"
              >
                {u.fullName || "Unknown"}
              </Link>
              <p className="text-[11px] text-slate-500 truncate">
                {u.headline || u.email}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-auto">
            {renderActions(u)}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Avatar ──────────────────────────────────────────────── */
function Avatar({ user, size = "md" }) {
  const px = size === "sm" ? "h-9 w-9" : "h-11 w-11";
  return (
    <div
      className={`${px} rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0 overflow-hidden`}
    >
      {user?.profilePicture ? (
        <img
          src={user.profilePicture}
          alt={user.fullName || "avatar"}
          className="h-full w-full object-cover"
        />
      ) : (
        (user?.fullName?.charAt(0) || "U").toUpperCase()
      )}
    </div>
  );
}

/* ── ActionBtn — accepts BOTH component and JSX element ──── */
function ActionBtn({
  icon,
  label,
  variant = "default",
  busy = false,
  disabled = false,
  onClick,
}) {
  const cls = {
    default: "border border-slate-200 text-slate-700 hover:bg-slate-50",
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    danger: "border border-red-200 text-red-600 hover:bg-red-50",
    ghost: "border border-slate-200 text-slate-600 hover:bg-slate-50",
  }[variant];

  // Safely render icon: JSX element OR component reference
  const renderIcon = () => {
    if (!icon) return null;
    if (React.isValidElement(icon)) {
      return React.cloneElement(icon, {
        className: "h-3.5 w-3.5",
      });
    }
    const Icon = icon;
    return <Icon className="h-3.5 w-3.5" />;
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy || disabled}
      className={`flex-1 inline-flex items-center justify-center gap-1.5 h-9 rounded-lg text-xs font-medium transition disabled:opacity-50 ${cls}`}
    >
      {renderIcon()}
      {busy ? "…" : label}
    </button>
  );
}