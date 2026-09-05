import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { 
  Menu, X, Sun, Moon, User, LogOut, Settings, 
  HelpCircle, Bell, Briefcase, Sparkles, ChevronDown,
  LayoutDashboard, FileText, PlusCircle, ShieldCheck,
  Building, Search, Compass, Bookmark
} from 'lucide-react';
import { aiService } from '../../services/aiService';
import toast from 'react-hot-toast';

const Navbar = ({ onMenuClick }) => {
  const { user, logout, isAuthenticated, isAdmin, isRecruiter, isSeeker } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const fetchNotifications = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await aiService.getNotifications();
      if (res?.data) {
        setNotifications(res.data);
      }
      const countRes = await aiService.getUnreadNotificationsCount();
      if (countRes?.data) {
        setUnreadCount(countRes.data.unreadCount || 0);
      }
    } catch (err) {
      // Quiet fail if notification endpoint offline
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const handleMarkAsRead = async (id) => {
    try {
      await aiService.markNotificationAsRead(id);
      fetchNotifications();
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await aiService.markAllNotificationsAsRead();
      fetchNotifications();
      toast.success('All notifications marked as read');
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const isActive = (path) => location.pathname === path;

  // Determine user dashboard link based on role
  const getDashboardLink = () => {
    if (isAdmin) return '/admin';
    if (isRecruiter) return '/recruiter';
    return '/seeker';
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#F7F9F7]/90 backdrop-blur-md border-b border-[#E0EDE6] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">

          {/* ═══════════════════════════════════
              BRAND LOGO & MOBILE MENU TOGGLE
          ═══════════════════════════════════ */}
          <div className="flex items-center gap-3">
            {isAuthenticated && (
              <button
                onClick={onMenuClick}
                className="p-2 rounded-xl text-[#1A1A1A] hover:bg-[#E0EDE6]/50 lg:hidden transition-colors"
                aria-label="Toggle Navigation Menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            
            <Link to="/" className="flex items-center gap-2.5 group">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
                style={{ background: '#2D5A3D', boxShadow: '0 4px 14px rgba(45,90,61,0.25)' }}
              >
                <Briefcase className="w-5 h-5 text-[#B5D5C5]" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span 
                    className="text-2xl font-bold tracking-tight text-[#1A1A1A]"
                    style={{ fontFamily: "'DM Serif Display', serif" }}
                  >
                    JobPortal
                  </span>
                  <span 
                    className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider"
                    style={{ background: 'rgba(181,213,197,0.4)', color: '#2D5A3D' }}
                  >
                    AI
                  </span>
                </div>
              </div>
            </Link>
          </div>

          {/* ═══════════════════════════════════
              CENTER NAVIGATION LINKS
          ═══════════════════════════════════ */}
          <div className="hidden md:flex items-center gap-1">
            <Link 
              to="/jobs" 
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                isActive('/jobs') 
                  ? 'bg-[#E0EDE6] text-[#2D5A3D]' 
                  : 'text-[#4A4A4A] hover:text-[#1A1A1A] hover:bg-[#E0EDE6]/40'
              }`}
            >
              Browse Jobs
            </Link>

            {isAuthenticated ? (
              <>
                <Link 
                  to={getDashboardLink()} 
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                    location.pathname.includes('/dashboard') || location.pathname.includes('/seeker') || location.pathname.includes('/admin') || location.pathname.includes('/recruiter')
                      ? 'bg-[#E0EDE6] text-[#2D5A3D]' 
                      : 'text-[#4A4A4A] hover:text-[#1A1A1A] hover:bg-[#E0EDE6]/40'
                  }`}
                >
                  Dashboard
                </Link>

                {(isSeeker || (!isAdmin && !isRecruiter)) && (
                  <>
                    <Link 
                      to="/seeker/applications" 
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                        isActive('/seeker/applications') 
                          ? 'bg-[#E0EDE6] text-[#2D5A3D]' 
                          : 'text-[#4A4A4A] hover:text-[#1A1A1A] hover:bg-[#E0EDE6]/40'
                      }`}
                    >
                      Applications
                    </Link>

                    <Link 
                      to="/seeker/saved" 
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                        isActive('/seeker/saved') 
                          ? 'bg-[#E0EDE6] text-[#2D5A3D]' 
                          : 'text-[#4A4A4A] hover:text-[#1A1A1A] hover:bg-[#E0EDE6]/40'
                      }`}
                    >
                      Saved Jobs
                    </Link>
                  </>
                )}

                {isRecruiter && (
                  <Link 
                    to="/recruiter/jobs/post" 
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${
                      isActive('/recruiter/jobs/post') 
                        ? 'bg-[#E0EDE6] text-[#2D5A3D]' 
                        : 'text-[#4A4A4A] hover:text-[#1A1A1A] hover:bg-[#E0EDE6]/40'
                    }`}
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-[#2D5A3D]" />
                    <span>Post a Job</span>
                  </Link>
                )}

                <Link 
                  to="/ai/resume-analyze" 
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${
                    location.pathname.includes('/ai/') 
                      ? 'bg-[#E0EDE6] text-[#2D5A3D]' 
                      : 'text-[#4A4A4A] hover:text-[#1A1A1A] hover:bg-[#E0EDE6]/40'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#2D5A3D]" />
                  <span>AI Suite</span>
                </Link>
              </>
            ) : (
              <Link 
                to="/ai/resume-analyze" 
                className="px-4 py-2 rounded-xl text-xs font-bold text-[#4A4A4A] hover:text-[#1A1A1A] hover:bg-[#E0EDE6]/40 transition-all duration-200 flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#2D5A3D]" />
                <span>AI Tools</span>
              </Link>
            )}
          </div>

          {/* ═══════════════════════════════════
              RIGHT SECTION: ACTIONS & PROFILE
          ═══════════════════════════════════ */}
          <div className="flex items-center gap-3">
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl text-[#4A4A4A] hover:text-[#1A1A1A] hover:bg-[#E0EDE6]/50 transition-colors"
              title="Toggle Theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-500" />
              ) : (
                <Moon className="w-4 h-4 text-[#4A4A4A]" />
              )}
            </button>

            {/* Notifications Bell */}
            {isAuthenticated && (
              <div className="relative">
                <button
                  onClick={() => {
                    setIsNotificationsOpen(!isNotificationsOpen);
                    setIsDropdownOpen(false);
                    fetchNotifications();
                  }}
                  className="p-2.5 rounded-xl text-[#4A4A4A] hover:text-[#1A1A1A] hover:bg-[#E0EDE6]/50 transition-colors relative"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-600 rounded-full ring-2 ring-[#F7F9F7]" />
                  )}
                </button>

                {/* Notifications Dropdown */}
                {isNotificationsOpen && (
                  <div className="absolute right-0 mt-3 w-80 bento-card p-0 shadow-2xl z-50 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[#E0EDE6] bg-[#F7F9F7]">
                      <span className="font-bold text-xs text-[#1A1A1A]" style={{ fontFamily: "'DM Serif Display', serif" }}>
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllAsRead}
                          className="text-[11px] font-bold text-[#2D5A3D] hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#E0EDE6]/50">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-8 text-center text-xs text-[#4A4A4A]">
                          No new notifications.
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.id}
                            onClick={() => {
                              if (!notif.isRead) handleMarkAsRead(notif.id);
                            }}
                            className={`p-3.5 hover:bg-[#F7F9F7] cursor-pointer transition-colors ${
                              !notif.isRead ? 'bg-[#E0EDE6]/30' : ''
                            }`}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <p className={`text-xs font-semibold ${!notif.isRead ? 'text-[#1A1A1A]' : 'text-[#4A4A4A]'}`}>
                                {notif.title}
                              </p>
                              {!notif.isRead && (
                                <span className="w-2 h-2 rounded-full bg-[#2D5A3D] shrink-0 mt-1" />
                              )}
                            </div>
                            <p className="text-[11px] text-[#4A4A4A] mt-1 line-clamp-2">
                              {notif.message}
                            </p>
                            <span className="text-[9px] text-[#4A4A4A] block mt-1.5 font-medium">
                              {new Date(notif.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Authenticated User Menu or Guest Buttons */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => {
                    setIsDropdownOpen(!isDropdownOpen);
                    setIsNotificationsOpen(false);
                  }}
                  className="flex items-center gap-2 p-1.5 pr-3 rounded-full hover:bg-[#E0EDE6]/50 transition-colors border border-[#E0EDE6]"
                >
                  <div 
                    className="w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center"
                    style={{ background: 'rgba(181,213,197,0.5)', color: '#2D5A3D' }}
                  >
                    {user?.firstName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="hidden sm:inline text-xs font-bold text-[#1A1A1A]">
                    {user?.firstName || 'Account'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#4A4A4A]" />
                </button>

                {/* User Dropdown Menu */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-64 bento-card p-2 shadow-2xl z-50 space-y-1">
                    <div className="p-3 border-b border-[#E0EDE6] mb-1">
                      <p className="text-sm font-bold text-[#1A1A1A]">
                        {user?.firstName} {user?.lastName}
                      </p>
                      <p className="text-xs text-[#4A4A4A] truncate mt-0.5">
                        {user?.email}
                      </p>
                      <div className="mt-2">
                        <span className="badge-light-green text-[10px] font-extrabold uppercase">
                          {user?.roles?.[0] || (isAdmin ? 'ADMIN' : isRecruiter ? 'RECRUITER' : 'SEEKER')}
                        </span>
                      </div>
                    </div>
                    
                    <Link
                      to={getDashboardLink()}
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1A1A1A] hover:bg-[#F7F9F7] transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#2D5A3D]" />
                      <span>Seeker Dashboard</span>
                    </Link>
                    
                    {(isSeeker || (!isAdmin && !isRecruiter)) && (
                      <>
                        <Link
                          to="/seeker/profile"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1A1A1A] hover:bg-[#F7F9F7] transition-colors"
                        >
                          <User className="w-4 h-4 text-[#2D5A3D]" />
                          <span>Profile Management</span>
                        </Link>

                        <Link
                          to="/seeker/applications"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1A1A1A] hover:bg-[#F7F9F7] transition-colors"
                        >
                          <FileText className="w-4 h-4 text-[#2D5A3D]" />
                          <span>My Applications</span>
                        </Link>

                        <Link
                          to="/seeker/saved"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1A1A1A] hover:bg-[#F7F9F7] transition-colors"
                        >
                          <Bookmark className="w-4 h-4 text-[#2D5A3D]" />
                          <span>Saved Positions</span>
                        </Link>
                      </>
                    )}

                    {isRecruiter && (
                      <Link
                        to="/recruiter/company"
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1A1A1A] hover:bg-[#F7F9F7] transition-colors"
                      >
                        <Building className="w-4 h-4 text-[#2D5A3D]" />
                        <span>Company Profile</span>
                      </Link>
                    )}

                    {isAdmin && (
                      <Link
                        to="/admin/registrations"
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1A1A1A] hover:bg-[#F7F9F7] transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#2D5A3D]" />
                        <span>Pending Approvals</span>
                      </Link>
                    )}
                    
                    <button
                      onClick={() => {
                        setIsDropdownOpen(false);
                        handleLogout();
                      }}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 w-full transition-colors mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="btn-pista-outline py-2 px-4 text-xs font-semibold"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="btn-forest py-2 px-4 text-xs font-semibold"
                >
                  Get Started
                </Link>
              </div>
            )}

          </div>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;