import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, User, Bell } from 'lucide-react';
import { aiService } from '../../services/aiService';
import toast from 'react-hot-toast';

const SeekerNavbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await aiService.getNotifications();
      if (res.data) setNotifications(res.data);
      
      const countRes = await aiService.getUnreadNotificationsCount();
      if (countRes.data) setUnreadCount(countRes.data.unreadCount);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await aiService.markNotificationAsRead(id);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await aiService.markAllNotificationsAsRead();
      fetchNotifications();
      toast.success('Notifications marked as read');
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() || 'U';

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="w-full bg-white border-b border-[#E0EDE6] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        
        {/* Logo Left */}
        <Link to="/seeker" className="flex items-center space-x-1.5 group">
          <span 
            className="text-2xl font-bold italic text-[#2D5A3D]" 
            style={{ fontFamily: "'DM Serif Display', serif" }}
          >
            AI Career
          </span>
          <span 
            className="text-lg font-light text-[#4A4A4A]" 
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            Platform
          </span>
        </Link>

        {/* Nav Links Center */}
        <div 
          className="hidden md:flex items-center space-x-8"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          <Link 
            to="/seeker" 
            className={`text-sm font-medium transition-colors ${
              isActive('/seeker') ? 'text-[#2D5A3D]' : 'text-[#4A4A4A] hover:text-[#2D5A3D]'
            }`}
          >
            Dashboard
          </Link>
          <Link 
            to="/jobs" 
            className={`text-sm font-medium transition-colors ${
              isActive('/jobs') ? 'text-[#2D5A3D]' : 'text-[#4A4A4A] hover:text-[#2D5A3D]'
            }`}
          >
            Browse Jobs
          </Link>
        </div>

        {/* Profile Right */}
        <div className="flex items-center space-x-4">
          
          {/* Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => {
                setIsNotificationsOpen(!isNotificationsOpen);
                setIsDropdownOpen(false);
                fetchNotifications();
              }}
              className="p-2 rounded-full hover:bg-[#F7F9F7] transition-colors relative"
            >
              <Bell className="w-5 h-5 text-[#4A4A4A] hover:text-[#2D5A3D]" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#2D5A3D] rounded-full" />
              )}
            </button>

            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E0EDE6] rounded-2xl shadow-xl py-2 z-50">
                <div className="flex items-center justify-between px-4 py-2 border-b border-[#E0EDE6]">
                  <span className="font-semibold text-sm text-[#1A1A1A]">Notifications</span>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllAsRead}
                      className="text-xs text-[#2D5A3D] hover:underline"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-[#4A4A4A]">
                      No notifications yet
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => {
                          if (!notif.isRead) handleMarkAsRead(notif.id);
                        }}
                        className={`px-4 py-3 border-b last:border-0 border-[#E0EDE6] hover:bg-[#F7F9F7] cursor-pointer transition-colors ${
                          !notif.isRead ? 'bg-[#B5D5C5]/10' : ''
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <p className={`text-xs font-semibold ${!notif.isRead ? 'text-[#1A1A1A]' : 'text-[#4A4A4A]'}`}>
                            {notif.title}
                          </p>
                          {!notif.isRead && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2D5A3D] shrink-0 ml-2 mt-1"></span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#4A4A4A] mt-1">
                          {notif.message}
                        </p>
                        <span className="text-[9px] text-[#4A4A4A]/60 block mt-2">
                          {new Date(notif.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Avatar Menu */}
          <div className="relative">
            <button
              onClick={() => {
                setIsDropdownOpen(!isDropdownOpen);
                setIsNotificationsOpen(false);
              }}
              className="flex items-center focus:outline-none"
            >
              <div className="w-9 h-9 rounded-full bg-[#2D5A3D] text-white flex items-center justify-center font-bold text-sm tracking-wider shadow-sm hover:opacity-90 transition-opacity">
                {initials}
              </div>
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E0EDE6] rounded-2xl shadow-xl py-1.5 z-50">
                <div className="px-4 py-3 border-b border-[#E0EDE6]">
                  <p className="text-sm font-semibold text-[#1A1A1A]">{user?.firstName} {user?.lastName}</p>
                  <p className="text-xs text-[#4A4A4A] truncate">{user?.email}</p>
                </div>
                
                <Link
                  to="/seeker/profile"
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center space-x-2 px-4 py-2 text-sm text-[#4A4A4A] hover:bg-[#F7F9F7] hover:text-[#2D5A3D] transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span>Profile</span>
                </Link>
                
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-4 py-2 w-full text-sm text-red-600 hover:bg-[#F7F9F7] transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>

        </div>

      </div>
    </nav>
  );
};

export default SeekerNavbar;
