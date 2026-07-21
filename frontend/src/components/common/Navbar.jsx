import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Menu, X, Sun, Moon, User, LogOut, Settings, HelpCircle, Bell } from 'lucide-react';
import { aiService } from '../../services/aiService';
import toast from 'react-hot-toast';

const Navbar = ({ onMenuClick }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const fetchNotifications = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await aiService.getNotifications();
      if (res.data) {
        setNotifications(res.data);
      }
      const countRes = await aiService.getUnreadNotificationsCount();
      if (countRes.data) {
        setUnreadCount(countRes.data.unreadCount);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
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

  return (
    <nav className="sticky top-0 z-50 glass-morphism border-b border-secondary-200 dark:border-secondary-700">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Menu */}
          <div className="flex items-center">
            {isAuthenticated && (
              <button
                onClick={onMenuClick}
                className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 lg:hidden"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            
            <Link to="/" className="flex items-center space-x-2 ml-2">
              <span className="text-2xl font-bold gradient-text">AI Career</span>
              <span className="hidden sm:inline text-secondary-600 dark:text-secondary-400">Platform</span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/jobs" className="text-secondary-600 hover:text-primary-600 dark:text-secondary-300 dark:hover:text-primary-400">
              Jobs
            </Link>
            {isAuthenticated && (
              <>
                <Link to="/seeker/dashboard" className="text-secondary-600 hover:text-primary-600 dark:text-secondary-300 dark:hover:text-primary-400">
                  Dashboard
                </Link>
                <Link to="/ai/resume-analyze" className="text-secondary-600 hover:text-primary-600 dark:text-secondary-300 dark:hover:text-primary-400">
                  AI Tools
                </Link>
              </>
            )}
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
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
                  className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors relative"
                >
                  <Bell className="w-5 h-5 text-secondary-600 dark:text-secondary-300" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {isNotificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 glass-morphism-card shadow-2xl py-2 z-50">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-secondary-100 dark:border-secondary-800">
                      <span className="font-semibold text-sm">Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllAsRead}
                          className="text-xs text-primary-600 dark:text-primary-400 hover:underline"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-6 text-center text-xs text-secondary-500 dark:text-secondary-400">
                          No notifications yet
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.id}
                            onClick={() => {
                              if (!notif.isRead) handleMarkAsRead(notif.id);
                            }}
                            className={`px-4 py-3 border-b last:border-0 border-secondary-100 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 cursor-pointer transition-colors ${
                              !notif.isRead ? 'bg-primary-50/30 dark:bg-primary-900/10' : ''
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <p className={`text-xs font-semibold ${!notif.isRead ? 'text-secondary-900 dark:text-white' : 'text-secondary-500 dark:text-secondary-400'}`}>
                                {notif.title}
                              </p>
                              {!notif.isRead && (
                                <span className="w-2 h-2 rounded-full bg-primary-500 shrink-0 ml-2 mt-1"></span>
                              )}
                            </div>
                            <p className="text-[11px] text-secondary-600 dark:text-secondary-300 mt-1">
                              {notif.message}
                            </p>
                            <span className="text-[9px] text-secondary-400 dark:text-secondary-500 block mt-2">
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

            {/* User Menu */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center space-x-2 p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-950/40 border border-primary-200 dark:border-primary-850 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold shadow-inner flex-shrink-0">
                    {user?.firstName?.[0] || user?.email?.[0] || 'U'}
                  </div>
                  <span className="hidden sm:inline text-sm font-medium">
                    {user?.firstName || 'User'}
                  </span>
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 glass-morphism-card shadow-2xl py-1.5 z-50">
                    <div className="px-4 py-3 border-b border-secondary-100 dark:border-secondary-800">
                      <p className="text-sm font-medium">{user?.firstName} {user?.lastName}</p>
                      <p className="text-xs text-secondary-500 dark:text-secondary-400 truncate">{user?.email}</p>
                    </div>
                    
                    <Link
                      to="/profile"
                      className="flex items-center space-x-2 px-4 py-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      <span>Profile</span>
                    </Link>
                    
                    <Link
                      to="/settings"
                      className="flex items-center space-x-2 px-4 py-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Settings</span>
                    </Link>
                    
                    <Link
                      to="/help"
                      className="flex items-center space-x-2 px-4 py-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                    >
                      <HelpCircle className="w-4 h-4" />
                      <span>Help</span>
                    </Link>
                    
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-2 px-4 py-2 w-full text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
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