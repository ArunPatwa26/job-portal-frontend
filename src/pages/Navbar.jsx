import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  FiBriefcase,
  FiLogOut,
  FiSearch,
  FiBookmark,
  FiHome,
  FiChevronDown,
  FiMessageCircle,
  FiUser,
  FiSettings,
  FiFileText,
  FiUsers,
  FiX,
  FiMenu,
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import config from '../config/config';
import { socket } from '../config/socket';
import { getUnreadCount } from '../services/chatApi';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [userId, setUserId] = useState(localStorage.getItem('jobuserId') || null);
  const [username, setUsername] = useState('User');
  const [profilePic, setProfilePic] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [unread, setUnread] = useState(0);

  const profileRef = useRef(null);
  const searchRef = useRef(null);

  /* ── Close profile dropdown on outside click ─────────── */
  useEffect(() => {
    const onClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  /* ── Close mobile search on route change ─────────────── */
  useEffect(() => {
    setShowMobileSearch(false);
    setMobileMenuOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  /* ── Fetch user info ─────────────────────────────────── */
  useEffect(() => {
    const fetchUserData = async () => {
      if (!userId) return;
      try {
        const res = await fetch(`${config.API_BASE_URL}api/users/${userId}`);
        if (!res.ok) throw new Error('Failed to fetch user');
        const data = await res.json();
        if (data?.fullName) setUsername(data.fullName);
        if (data?.profilePicture) setProfilePic(data.profilePicture);
      } catch (err) {
        console.error('Error fetching user info:', err);
      }
    };
    fetchUserData();
  }, [userId]);

  /* ── Unread badge (REST + Socket.IO) ─────────────────── */
  useEffect(() => {
    if (!userId) return;
    let mounted = true;

    const load = async () => {
      try {
        const res = await getUnreadCount(userId);
        if (mounted) setUnread(res.data?.unread || 0);
      } catch {
        /* ignore */
      }
    };
    load();

    const onEvent = () => load();
    socket.on('newMessage', onEvent);
    socket.on('messagesRead', onEvent);

    return () => {
      mounted = false;
      socket.off('newMessage', onEvent);
      socket.off('messagesRead', onEvent);
    };
  }, [userId]);

  /* ── Logout ──────────────────────────────────────────── */
  const handleLogout = () => {
    localStorage.removeItem('jobuserId');
    localStorage.removeItem('jobuserRole');
    localStorage.removeItem('usertoken');
    socket.disconnect();
    setUserId(null);
    navigate('/auth');
  };

  /* ── Search ──────────────────────────────────────────── */
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/jobs?search=${encodeURIComponent(searchQuery.trim())}`);
      setShowMobileSearch(false);
    }
  };

  const role = localStorage.getItem('jobuserRole');
  const chatBasePath = role === 'recruiter' ? '/recruiter/chat' : '/chat';

  const navItems = [
    { path: '/', icon: <FiHome size={17} />, label: 'Home' },
    { path: '/jobs', icon: <FiBriefcase size={17} />, label: 'Jobs' },
    { path: '/saved-jobs', icon: <FiBookmark size={17} />, label: 'Saved' },
    {
      path: '/my-applications',
      icon: <FiFileText size={17} />,
      label: 'Applications',
    },
    { path: '/network', icon: <FiUsers size={17} />, label: 'Network' },
  ];

  const isChatActive = location.pathname.startsWith(chatBasePath);
  const isActive = (path) =>
    path === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(path);

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-3">
          {/* ── Left: Logo + desktop nav ─────────────────── */}
          <div className="flex items-center gap-6 min-w-0">
            <Link to="/" className="flex items-center gap-2 flex-shrink-0 group">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="h-9 w-9 rounded-lg bg-blue-600 flex items-center justify-center shadow-md shadow-blue-500/20"
              >
                <svg
                  className="h-5 w-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path d="M12 14L8 10H16L12 14Z" fill="currentColor" />
                  <path d="M12 14L16 18H8L12 14Z" fill="currentColor" />
                </svg>
              </motion.div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Job<span className="text-blue-600">Connect</span>
              </span>
            </Link>

            {/* Desktop nav — underline indicator style */}
            <div className="hidden md:flex items-center h-full">
              {navItems.map((item) => {
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`relative h-16 flex items-center gap-2 px-4 text-sm font-medium transition-colors ${
                      active
                        ? 'text-blue-600'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.icon}
                    <span className="hidden lg:inline">{item.label}</span>
                    {active && (
                      <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-blue-600 rounded-t-full" />
                    )}
                  </Link>
                );
              })}

              {/* Messages link */}
              {userId && (
                <Link
                  to={chatBasePath}
                  className={`relative h-16 flex items-center gap-2 px-4 text-sm font-medium transition-colors ${
                    isChatActive
                      ? 'text-blue-600'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="relative">
                    <FiMessageCircle size={17} />
                    {unread > 0 && (
                      <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-semibold flex items-center justify-center leading-none">
                        {unread > 99 ? '99+' : unread}
                      </span>
                    )}
                  </span>
                  <span className="hidden lg:inline">Messages</span>
                  {isChatActive && (
                    <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-blue-600 rounded-t-full" />
                  )}
                </Link>
              )}
            </div>
          </div>

          {/* ── Right: search + actions ──────────────────── */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Mobile search toggle */}
            <button
              onClick={() => setShowMobileSearch((v) => !v)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Search"
            >
              <FiSearch size={19} />
            </button>

            {/* Desktop search pill */}
            <form
              onSubmit={handleSearch}
              className="hidden md:flex relative w-56 lg:w-64"
            >
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
              <input
                ref={searchRef}
                type="text"
                placeholder="Search jobs, companies…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSearchQuery('');
                    searchRef.current?.blur();
                  }
                }}
                className="w-full h-9 pl-9 pr-3 rounded-full bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition"
              />
            </form>

            {/* Mobile Messages icon with badge */}
            {userId && (
              <Link
                to={chatBasePath}
                className="md:hidden relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                aria-label="Messages"
              >
                <FiMessageCircle size={19} />
                {unread > 0 && (
                  <span className="absolute top-1 right-1 min-w-[14px] h-3.5 px-1 rounded-full bg-red-500 text-white text-[9px] font-semibold flex items-center justify-center leading-none">
                    {unread > 99 ? '99+' : unread}
                  </span>
                )}
              </Link>
            )}

            {/* Profile or auth links */}
            {userId ? (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex items-center gap-1.5 rounded-full p-1 pr-1.5 hover:bg-slate-100 transition-colors focus:outline-none"
                >
                  <motion.div whileHover={{ scale: 1.05 }}>
                    {profilePic ? (
                      <img
                        src={profilePic}
                        alt={username}
                        className="h-9 w-9 rounded-full object-cover ring-2 ring-white shadow-sm"
                      />
                    ) : (
                      <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold shadow-sm">
                        {username.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </motion.div>
                  <FiChevronDown
                    className={`hidden lg:inline h-4 w-4 text-slate-500 transition-transform ${
                      profileOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-3">
                        {profilePic ? (
                          <img
                            src={profilePic}
                            alt={username}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                            {username.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-xs text-slate-500">Signed in as</p>
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {username}
                          </p>
                        </div>
                      </div>

                      <div className="py-1.5">
                        <DropdownItem
                          to="/profile"
                          icon={<FiUser />}
                          label="Your profile"
                          onClick={() => setProfileOpen(false)}
                        />
                        <DropdownItem
                          to={chatBasePath}
                          icon={<FiMessageCircle />}
                          label="Messages"
                          badge={unread}
                          onClick={() => setProfileOpen(false)}
                        />
                        <DropdownItem
                          to="/settings"
                          icon={<FiSettings />}
                          label="Settings"
                          onClick={() => setProfileOpen(false)}
                        />
                      </div>

                      <div className="border-t border-slate-100">
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                          <FiLogOut className="h-4 w-4" />
                          Sign out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 ml-1">
                <Link
                  to="/auth?type=login"
                  className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/auth?type=register"
                  className="hidden sm:inline-flex items-center h-9 px-4 rounded-full bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition-colors"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile search expander ─────────────────────────── */}
      <AnimatePresence>
        {showMobileSearch && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden bg-white border-t border-slate-100"
          >
            <form onSubmit={handleSearch} className="px-4 py-3">
              <div className="relative">
                <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search jobs…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-10 pl-10 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition"
                />
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Mobile drawer ─────────────────────────────────── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden bg-white border-t border-slate-100 shadow-lg"
          >
            <div className="px-3 py-3 space-y-0.5">
              {navItems.map((item) => {
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                );
              })}

              {userId && (
                <Link
                  to={chatBasePath}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isChatActive
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <FiMessageCircle size={17} />
                    Messages
                  </span>
                  {unread > 0 && (
                    <span className="min-w-[18px] h-4 px-1.5 rounded-full bg-red-500 text-white text-[10px] font-semibold flex items-center justify-center">
                      {unread > 99 ? '99+' : unread}
                    </span>
                  )}
                </Link>
              )}
            </div>

            <div className="px-3 pb-4 pt-2 border-t border-slate-100">
              {userId ? (
                <>
                  <div className="flex items-center gap-3 px-3 py-2.5">
                    {profilePic ? (
                      <img
                        src={profilePic}
                        alt={username}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                        {username.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {username}
                      </p>
                    </div>
                  </div>

                  <div className="mt-1 space-y-0.5">
                    <Link
                      to="/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                    >
                      <FiUser size={16} /> Your profile
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                    >
                      <FiSettings size={16} /> Settings
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                      <FiLogOut size={16} /> Sign out
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-2 pt-2">
                  <Link
                    to="/auth?type=login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full text-center px-4 py-2.5 rounded-lg text-sm font-medium text-blue-600 border border-blue-200 hover:bg-blue-50 transition-colors"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/auth?type=register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full text-center px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                  >
                    Create account
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

/* ── Small helper ────────────────────────────────────────── */
function DropdownItem({ to, icon, label, badge, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center justify-between px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
    >
      <span className="flex items-center gap-2.5">
        <span className="[&>svg]:h-4 [&>svg]:w-4 text-slate-500">{icon}</span>
        {label}
      </span>
      {badge > 0 && (
        <span className="min-w-[18px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-semibold flex items-center justify-center">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </Link>
  );
}