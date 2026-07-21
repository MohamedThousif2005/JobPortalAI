import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Home,
  Users,
  Briefcase,
  FileText,
  BarChart3,
  User,
  Building,
  Calendar,
  MessageSquare,
  Zap,
  Target,
  GraduationCap,
  Clock,
  Star,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose, isCollapsed, onToggleCollapse }) => {
  const location = useLocation();
  const { isAdmin, isRecruiter, isSeeker } = useAuth();

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const getLinkClasses = (path) => {
    const base = 'flex items-center rounded-xl transition-all duration-300 group relative';
    const padding = isCollapsed ? 'p-3 justify-center' : 'px-4 py-3 space-x-3';
    const active = 'bg-primary-50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400 font-semibold border-l-4 border-primary-500 rounded-l-none pl-3';
    const inactive = 'text-secondary-500 hover:text-secondary-900 hover:bg-secondary-100/70 dark:text-secondary-400 dark:hover:text-white dark:hover:bg-secondary-800/50';
    return `${base} ${padding} ${isActive(path) ? active : inactive}`;
  };

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between py-6">
      <div className="flex-1 overflow-y-auto scrollbar-hide px-3">
        {/* Collapse toggle (Desktop only) */}
        <div className="hidden lg:flex justify-end mb-4">
          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg border border-secondary-200 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-800 text-secondary-500 hover:text-secondary-800 dark:hover:text-white transition-colors"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="space-y-1.5">
          {/* Common Links */}
          <Link to="/" className={getLinkClasses('/')}>
            <Home className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span className="text-sm">Home</span>}
            {isCollapsed && (
              <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                Home
              </span>
            )}
          </Link>

          {/* Admin Links */}
          {isAdmin && (
            <>
              {!isCollapsed ? (
                <div className="px-4 py-3 text-[10px] font-bold text-secondary-400 dark:text-secondary-500 uppercase tracking-widest">
                  Admin Control
                </div>
              ) : (
                <div className="border-t border-secondary-200 dark:border-secondary-800 my-2" />
              )}
              <Link to="/admin" className={getLinkClasses('/admin')}>
                <BarChart3 className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="text-sm">Dashboard</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Dashboard
                  </span>
                )}
              </Link>
              <Link to="/admin/registrations" className={getLinkClasses('/admin/registrations')}>
                <Users className="w-5 h-5 flex-shrink-0 text-amber-500" />
                {!isCollapsed && <span className="text-sm">Pending Approval</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Pending Approval
                  </span>
                )}
              </Link>
              <Link to="/admin/users" className={getLinkClasses('/admin/users')}>
                <Users className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="text-sm">Users</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Users
                  </span>
                )}
              </Link>
              <Link to="/admin/companies" className={getLinkClasses('/admin/companies')}>
                <Building className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="text-sm">Companies</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Companies
                  </span>
                )}
              </Link>
              <Link to="/admin/jobs" className={getLinkClasses('/admin/jobs')}>
                <Briefcase className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="text-sm">Jobs</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Jobs
                  </span>
                )}
              </Link>
            </>
          )}

          {/* Recruiter Links */}
          {isRecruiter && (
            <>
              {!isCollapsed ? (
                <div className="px-4 py-3 text-[10px] font-bold text-secondary-400 dark:text-secondary-500 uppercase tracking-widest">
                  Recruiter Hub
                </div>
              ) : (
                <div className="border-t border-secondary-200 dark:border-secondary-800 my-2" />
              )}
              <Link to="/recruiter" className={getLinkClasses('/recruiter')}>
                <BarChart3 className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="text-sm">Dashboard</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Dashboard
                  </span>
                )}
              </Link>
              <Link to="/recruiter/company" className={getLinkClasses('/recruiter/company')}>
                <Building className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="text-sm">Company Profile</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Company Profile
                  </span>
                )}
              </Link>
              <Link to="/recruiter/jobs" className={getLinkClasses('/recruiter/jobs')}>
                <Briefcase className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="text-sm">Manage Jobs</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Manage Jobs
                  </span>
                )}
              </Link>
              <Link to="/recruiter/applicants" className={getLinkClasses('/recruiter/applicants')}>
                <Users className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="text-sm">Applicants</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Applicants
                  </span>
                )}
              </Link>
              <Link to="/recruiter/interviews" className={getLinkClasses('/recruiter/interviews')}>
                <Calendar className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="text-sm">Interviews</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Interviews
                  </span>
                )}
              </Link>
            </>
          )}

          {/* Seeker Links */}
          {isSeeker && (
            <>
              {!isCollapsed ? (
                <div className="px-4 py-3 text-[10px] font-bold text-secondary-400 dark:text-secondary-500 uppercase tracking-widest">
                  Candidate Portal
                </div>
              ) : (
                <div className="border-t border-secondary-200 dark:border-secondary-800 my-2" />
              )}
              <Link to="/seeker" className={getLinkClasses('/seeker')}>
                <BarChart3 className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="text-sm">Dashboard</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Dashboard
                  </span>
                )}
              </Link>
              <Link to="/seeker/profile" className={getLinkClasses('/seeker/profile')}>
                <User className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="text-sm">My Profile</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    My Profile
                  </span>
                )}
              </Link>
              <Link to="/seeker/applications" className={getLinkClasses('/seeker/applications')}>
                <FileText className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="text-sm">Applications</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Applications
                  </span>
                )}
              </Link>
              <Link to="/seeker/saved" className={getLinkClasses('/seeker/saved')}>
                <Star className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="text-sm">Saved Jobs</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Saved Jobs
                  </span>
                )}
              </Link>
            </>
          )}

          {/* AI Tools */}
          {(isSeeker || isAdmin) && (
            <>
              {!isCollapsed ? (
                <div className="px-4 py-3 text-[10px] font-bold text-secondary-400 dark:text-secondary-500 uppercase tracking-widest animate-pulse">
                  AI Power tools
                </div>
              ) : (
                <div className="border-t border-secondary-200 dark:border-secondary-800 my-2" />
              )}
              <Link to="/ai/resume-analyze" className={getLinkClasses('/ai/resume-analyze')}>
                <FileText className="w-5 h-5 flex-shrink-0 text-primary-500" />
                {!isCollapsed && <span className="text-sm">Resume Analyzer</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Resume Analyzer
                  </span>
                )}
              </Link>
              <Link to="/ai/resume-build" className={getLinkClasses('/ai/resume-build')}>
                <Zap className="w-5 h-5 flex-shrink-0 text-amber-500" />
                {!isCollapsed && <span className="text-sm">Resume Builder</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Resume Builder
                  </span>
                )}
              </Link>
              <Link to="/ai/job-match" className={getLinkClasses('/ai/job-match')}>
                <Target className="w-5 h-5 flex-shrink-0 text-red-500" />
                {!isCollapsed && <span className="text-sm">Job Match</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Job Match
                  </span>
                )}
              </Link>
              <Link to="/ai/interview-questions" className={getLinkClasses('/ai/interview-questions')}>
                <MessageSquare className="w-5 h-5 flex-shrink-0 text-blue-500" />
                {!isCollapsed && <span className="text-sm">Interview Prep</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Interview Prep
                  </span>
                )}
              </Link>
              <Link to="/ai/mock-interview" className={getLinkClasses('/ai/mock-interview')}>
                <GraduationCap className="w-5 h-5 flex-shrink-0 text-purple-500" />
                {!isCollapsed && <span className="text-sm">Mock Interview</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Mock Interview
                  </span>
                )}
              </Link>
              <Link to="/ai/career-roadmap" className={getLinkClasses('/ai/career-roadmap')}>
                <Clock className="w-5 h-5 flex-shrink-0 text-emerald-500" />
                {!isCollapsed && <span className="text-sm">Career Roadmap</span>}
                {isCollapsed && (
                  <span className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                    Career Roadmap
                  </span>
                )}
              </Link>
            </>
          )}
        </nav>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile sidebar overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`
          fixed top-20 left-4 z-35 rounded-2xl border border-secondary-200/50 dark:border-secondary-800/80 bg-white/75 dark:bg-secondary-900/65 backdrop-blur-xl transition-all duration-300 shadow-xl
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          ${isCollapsed ? 'w-20' : 'w-64'}
          h-[calc(100vh-6rem)]
        `}
      >
        {sidebarContent}
      </aside>
    </>
  );
};

export default Sidebar;