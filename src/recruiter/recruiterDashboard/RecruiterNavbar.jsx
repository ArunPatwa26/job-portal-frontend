import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  FiBriefcase,
  FiUsers,
  FiLogOut,
  FiBell,
  FiMessageSquare,
  FiSearch,
  FiChevronDown,
  FiPlusCircle,
  FiUser,
  FiMenu,
  FiSettings,
} from 'react-icons/fi';
import { RiDashboardLine } from 'react-icons/ri';
import config from '../../config/config';
import { socket } from '../../config/socket';
import { getUnreadCount } from '../../services/chatApi';

export default function RecruiterNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [userId, setUserId] = useState(localStorage.getItem('jobuserId') || null);
  const [username, setUsername] = useState('Recruiter');
  const [profilePic, setProfilePic] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [unread, setUnread] = useState(0);
  const profileRef = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => {
    const handleStorageChange = () => {
      const id = localStorage.getItem('jobuserId');
      setUserId(id);
      if (!id) setUsername('Recruiter');
    };
    window.addEventListener('storage', handleStorageChange);
    handleStorageChange();
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!userId) {
        setUsername('Recruiter');
        return;
      }
      try {
        const response = await fetch(`${config.API_BASE_URL}api/users/${userId}`);
        if (!response.ok) throw new Error('Failed to fetch user data');
        const data = await response.json();
        if (data?.fullName) setUsername(data.fullName);
        if (data?.profilePicture) setProfilePic(data.profilePicture);
      } catch (err) {
        console.error('Error fetching recruiter info:', err);
      }
    };
    fetchUserData();
  }, [userId]);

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

  const handleLogout = () => {
    localStorage.removeItem('jobuserRole');
    localStorage.removeItem('jobuserId');
    localStorage.removeItem('usertoken');
    socket.disconnect();
    setUserId(null);
    navigate('/auth');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/applicants?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const navItems = [
    { path: '/recruiterdashboard', icon: <RiDashboardLine size={17} />, label: 'Home' },
    { path: '/all-employee', icon: <FiPlusCircle size={17} />, label: 'All Employee' },
    { path: '/my-jobs', icon: <FiBriefcase size={17} />, label: 'My Jobs' },
    { path: '/applicants', icon: <FiUsers size={17} />, label: 'Applicants' },
  ];

  const isChatActive = location.pathname.startsWith('/recruiter/chat');
  const isActive = (path) =>
    path === '/recruiterdashboard'
      ? location.pathname === '/recruiterdashboard'
      : location.pathname.startsWith(path);

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-3">
          {/* Logo + desktop nav */}
          <div className="flex items-center gap-6 min-w-0">
            <Link to="/recruiterdashboard" className="flex items-center gap-2 flex-shrink-0">
              <div className="h-9 w-9 rounded-lg bg-blue-600 flex items-center justify-center shadow-md shadow-blue-500/20">
                <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                  <path d="M12 14L8 10H16L12 14Z" fill="currentColor" />
                  <path d="M12 14L16 18H8L12 14Z" fill="currentColor" />
                </svg>
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Job<span className="text-blue-600">Connect</span>
              </span>
            </Link>

            <div className="hidden md:flex items-center h-full">
              {navItems.map((item) => {
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    aria-current={active ? "page" : undefined}
                    className={`relative h-16 flex items-center gap-2 px-4 text-sm font-medium transition-colors ${
                      active ? 'text-blue-600' : 'text-slate-600 hover:text-slate-900'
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

              {userId && (
                <Link
                  to="/recruiter/chat"
                  aria-current={isChatActive ? "page" : undefined}
                  className={`relative h-16 flex items-center gap-2 px-4 text-sm font-medium transition-colors ${
                    isChatActive ? 'text-blue-600' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="relative">
                    <FiMessageSquare size={17} />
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

          {/* Right side */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <form onSubmit={handleSearch} className="hidden md:flex relative w-56">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search candidates…"
                className="w-full h-9 pl-9 pr-3 rounded-full bg-slate-50 border border-slate-200 text-xs placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition"
              />
            </form>

            {userId && (
              <Link
                to="/recruiter/chat"
                className="md:hidden relative p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                aria-label="Messages"
              >
                <FiMessageSquare size={19} />
                {unread > 0 && (
                  <span className="absolute top-1 right-1 min-w-[14px] h-3.5 px-1 rounded-full bg-red-500 text-white text-[9px] font-semibold flex items-center justify-center leading-none">
                    {unread > 99 ? '99+' : unread}
                  </span>
                )}
              </Link>
            )}

            <button
              type="button"
              className="hidden md:inline-flex relative p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Notifications"
            >
              <FiBell size={19} />
            </button>

            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-1.5 rounded-full p-1 pr-1.5 hover:bg-slate-100 transition-colors"
              >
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
                <FiChevronDown
                  className={`hidden lg:inline h-4 w-4 text-slate-500 transition-transform ${
                    profileOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="origin-top-right absolute right-0 mt-2 w-60 rounded-2xl shadow-xl bg-white border border-slate-200 z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-xs text-slate-500">Signed in as</p>
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {username}
                    </p>
                  </div>
                  <div className="py-1.5">
                    <Link
                      to="/recruiterprofile"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600"
                      onClick={() => setProfileOpen(false)}
                    >
                      <FiUser className="h-4 w-4" /> Your profile
                    </Link>
                    <Link
                      to="/recruiter/chat"
                      className="flex items-center justify-between px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600"
                      onClick={() => setProfileOpen(false)}
                    >
                      <span className="flex items-center gap-2.5">
                        <FiMessageSquare className="h-4 w-4" /> Messages
                      </span>
                      {unread > 0 && (
                        <span className="min-w-[18px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-semibold flex items-center justify-center">
                          {unread > 99 ? '99+' : unread}
                        </span>
                      )}
                    </Link>
                    <Link
                      to="/recruiter/settings"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600"
                      onClick={() => setProfileOpen(false)}
                    >
                      <FiSettings className="h-4 w-4" /> Settings
                    </Link>
                  </div>
                  <div className="border-t border-slate-100">
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-red-50 hover:text-red-600"
                    >
                      <FiLogOut className="h-4 w-4" /> Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <FiX className="h-5 w-5" />
              ) : (
                <FiMenu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 shadow-lg">
          <div className="px-3 py-3 space-y-0.5">
            <form onSubmit={handleSearch} className="px-1 relative mb-2">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search candidates…"
                className="w-full h-10 pl-10 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-500 outline-none"
              />
            </form>

            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active ? 'bg-blue-50 text-blue-600' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}

            {userId && (
              <Link
                to="/recruiter/chat"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isChatActive ? 'bg-blue-50 text-blue-600' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-3">
                  <FiMessageSquare size={17} /> Messages
                </span>
                {unread > 0 && (
                  <span className="min-w-[18px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-semibold flex items-center justify-center">
                    {unread > 99 ? '99+' : unread}
                  </span>
                )}
              </Link>
            )}
          </div>

          <div className="px-3 pb-4 pt-2 border-t border-slate-100">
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
                <p className="text-sm font-semibold text-slate-900 truncate">{username}</p>
                <p className="text-xs text-slate-500">Recruiter</p>
              </div>
            </div>
            <div className="mt-1 space-y-0.5">
              <Link
                to="/recruiterprofile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-blue-600"
              >
                <FiUser size={16} /> Your profile
              </Link>
              <Link
                to="/recruiter/settings"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-blue-600"
              >
                <FiSettings size={16} /> Settings
              </Link>
              <button
                onClick={() => {
                  handleLogout();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-red-50 hover:text-red-600"
              >
                <FiLogOut size={16} /> Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}