import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/userService';
import { applicationService } from '../../services/applicationService';
import { jobService } from '../../services/jobService';
import {
  User, Briefcase, FileText, Star,
  Calendar, Clock, ChevronRight, Plus,
  RefreshCw, Target, Zap, MessageSquare,
  GraduationCap, Heart, MapPin, DollarSign,
  Search, Filter
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

// Circular Progress Ring Component with entrance animation
const CircularProgressRing = ({ percentage }) => {
  const radius = 56;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const [offset, setOffset] = useState(circumference);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      const progressOffset = circumference - (percentage / 100) * circumference;
      setOffset(progressOffset);
    }, 150);
    return () => clearTimeout(timer);
  }, [percentage, circumference]);

  return (
    <div className="relative flex items-center justify-center w-36 h-36">
      <svg className="w-full h-full transform -rotate-90">
        {/* Track */}
        <circle
          cx="72"
          cy="72"
          r={radius}
          stroke="#E8EDE9"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Progress Arc */}
        <circle
          cx="72"
          cy="72"
          r={radius}
          stroke="#2D5A3D"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span 
          className="text-3xl font-extrabold text-[#1A1A1A] leading-none"
          style={{ fontFamily: "'DM Serif Display', serif" }}
        >
          {percentage}%
        </span>
        <span className="text-[9px] tracking-widest uppercase font-semibold text-[#4A4A4A] mt-1.5">
          Strength
        </span>
      </div>
    </div>
  );
};

const SeekerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalApplications: 0,
    activeApplications: 0,
    savedJobsCount: 0,
    profileCompletion: 0,
    interviewCount: 0,
    offerCount: 0
  });

  const [recentApplications, setRecentApplications] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [userProfile, setUserProfile] = useState(null);

  // Search/Filter states for detailed Applications tab
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch user profile
      const profile = await userService.getCurrentUser();
      setUserProfile(profile);

      // 2. Fetch applications
      const applications = await applicationService.getMyApplications({ page: 0, size: 100 });
      const allApps = applications.content || [];
      setRecentApplications(allApps.slice(0, 4));

      // 3. Fetch recommended jobs
      const jobs = await jobService.getJobs({ page: 0, size: 6 });
      setRecommendedJobs(jobs.content || []);

      // 4. Fetch saved jobs
      let featuredJobs = [];
      try {
        featuredJobs = await jobService.getFeaturedJobs();
        setSavedJobs(featuredJobs.slice(0, 5));
      } catch (err) {
        console.error('Failed to load saved jobs', err);
      }

      // Calculate stats
      setStats({
        totalApplications: allApps.length,
        activeApplications: allApps.filter(a => 
          ['APPLIED', 'REVIEWED', 'SHORTLISTED', 'INTERVIEW_SCHEDULED'].includes(a.status)
        ).length,
        savedJobsCount: featuredJobs.slice(0, 5).length,
        profileCompletion: calculateProfileCompletion(profile),
        interviewCount: allApps.filter(a => a.status === 'INTERVIEW_SCHEDULED' || a.status === 'INTERVIEWED').length,
        offerCount: allApps.filter(a => a.status === 'OFFERED' || a.status === 'HIRED').length
      });
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const calculateProfileCompletion = (profile) => {
    let completed = 0;
    const total = 7;
    
    if (profile?.firstName) completed++;
    if (profile?.lastName) completed++;
    if (profile?.bio) completed++;
    if (profile?.location) completed++;
    if (profile?.linkedinUrl) completed++;
    if (profile?.githubUrl) completed++;
    if (profile?.profilePictureUrl) completed++;
    
    return Math.round((completed / total) * 100);
  };

  const getRelativeDate = (dateString) => {
    if (!dateString) return 'Recent';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays} days ago`;
  };

  const getStatusPill = (status) => {
    const interviewStatuses = ['INTERVIEW_SCHEDULED', 'INTERVIEWED'];
    const appliedStatuses = ['APPLIED', 'REVIEWED', 'SHORTLISTED', 'OFFERED', 'HIRED'];
    
    if (interviewStatuses.includes(status)) {
      return <span className="badge-sand">Interview</span>;
    } else if (appliedStatuses.includes(status)) {
      return <span className="badge-light-green">Applied</span>;
    } else {
      return <span className="px-3.5 py-1 text-xs font-semibold rounded-full bg-gray-200 text-[#4A4A4A] inline-block font-sans">Closed</span>;
    }
  };

  // 6 AI Tools list
  const aiToolsList = [
    {
      name: 'Resume Analyzer',
      desc: 'Evaluate your resume against top job descriptions and get a match score.',
      path: '/ai/resume-analyze',
      icon: FileText
    },
    {
      name: 'Resume Builder',
      desc: 'Generate a professional, ATS-optimized resume using AI insights.',
      path: '/ai/resume-build',
      icon: Zap
    },
    {
      name: 'Job Match Analyzer',
      desc: 'Check how well your profile aligns with selected job listings in real-time.',
      path: '/ai/job-match',
      icon: Target
    },
    {
      name: 'Interview Prep',
      desc: 'Practice tailored interview questions and prepare your winning responses.',
      path: '/ai/interview-questions',
      icon: MessageSquare
    },
    {
      name: 'Mock Interview',
      desc: 'Conduct a simulated AI mock interview and receive detailed feedback.',
      path: '/ai/mock-interview',
      icon: GraduationCap
    },
    {
      name: 'Career Roadmap',
      desc: 'Visualize and plan your step-by-step career path powered by AI analysis.',
      path: '/ai/career-roadmap',
      icon: Clock
    }
  ];

  // Filters for Applications
  const handleRemoveSaved = (jobId) => {
    if (!window.confirm('Remove this job from saved?')) return;
    setSavedJobs(savedJobs.filter(job => job.id !== jobId));
    toast.success('Job removed from saved');
  };

  // Render Loader
  if (loading && activeTab === 'Overview') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] py-12">
        <div className="w-12 h-12 rounded-full border-4 border-[#B5D5C5] border-t-[#2D5A3D] animate-spin mb-4" />
        <p className="text-sm font-medium text-[#4A4A4A]">Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-fade-slide" style={{ animationDelay: '0ms' }}>
      
      {/* Header and Welcome */}
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-[#E0EDE6] pb-8">
        <div>
          <h1 
            className="text-4xl md:text-5xl font-bold tracking-tight text-[#1A1A1A]"
            style={{ fontFamily: "'DM Serif Display', serif" }}
          >
            Dashboard
          </h1>
          <p className="text-[#4A4A4A] mt-2 font-medium">
            Welcome back, {user?.firstName || 'Candidate'}. Here is your career status at a glance.
          </p>
        </div>
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <button
            onClick={fetchDashboardData}
            className="btn-pista-outline flex items-center space-x-2 py-2.5 px-5 text-sm font-semibold"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
          <Link
            to="/seeker/profile"
            className="btn-forest flex items-center space-x-2 py-2.5 px-5 text-sm font-semibold"
          >
            <User className="w-4 h-4" />
            <span>Edit Profile</span>
          </Link>
        </div>
      </div>

      {/* Horizontal pill-based tab navigation */}
      <div className="flex flex-wrap items-center gap-3">
        {['Overview', 'Applications', 'Saved Jobs', 'AI Tools'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2.5 rounded-full text-sm font-semibold tracking-wide transition-all duration-300 cursor-pointer ${
              activeTab === tab
                ? 'bg-[#2D5A3D] text-white shadow-md'
                : 'bg-white text-[#4A4A4A] border border-[#E0EDE6] hover:bg-[#B5D5C5]/10 hover:text-[#2D5A3D]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content Rendering based on Tab */}
      
      {activeTab === 'Overview' && (
        <div className="space-y-12">
          
          {/* Asymmetric Bento Grid for Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-[20px]">
            
            {/* Left/Middle Column (Spans 2 cols on lg) */}
            <div className="lg:col-span-2 space-y-[20px]">
              
              {/* Profile Strength Hero Card (Spans 2 logical cols) */}
              <div 
                className="bento-card flex flex-col sm:flex-row items-center justify-between p-7 min-h-[220px]"
                style={{ animationDelay: '100ms' }}
              >
                <div className="space-y-4 max-w-sm text-center sm:text-left mb-6 sm:mb-0">
                  <h3 className="text-2xl font-bold tracking-tight">Profile Strength</h3>
                  <p className="text-sm text-[#4A4A4A]">
                    Complete your personal information, links, and documents to stand out and unlock matching opportunities.
                  </p>
                  <Link
                    to="/seeker/profile"
                    className="btn-forest text-xs font-semibold inline-flex"
                  >
                    Complete Profile
                  </Link>
                </div>
                <div className="flex-shrink-0">
                  <CircularProgressRing percentage={stats.profileCompletion} />
                </div>
              </div>

              {/* Two Medium Cards Side-by-Side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[20px]">
                {/* Applications Card */}
                <div 
                  className="bento-card flex flex-col justify-between p-7 min-h-[220px]"
                  style={{ animationDelay: '200ms' }}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#4A4A4A] opacity-80">
                      Total Applications
                    </span>
                    <Briefcase className="w-5 h-5 text-[#2D5A3D]" />
                  </div>
                  <div>
                    <div className="text-massive leading-none font-extrabold">{stats.totalApplications}</div>
                    <span className="text-[10px] text-[#4A4A4A] tracking-wider uppercase font-semibold block mt-2">
                      Applications submitted
                    </span>
                  </div>
                </div>

                {/* Interviews Card */}
                <div 
                  className="bento-card flex flex-col justify-between p-7 min-h-[220px]"
                  style={{ animationDelay: '300ms' }}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#4A4A4A] opacity-80">
                      Interviews
                    </span>
                    <Calendar className="w-5 h-5 text-[#2D5A3D]" />
                  </div>
                  <div>
                    <div className="text-massive leading-none font-extrabold">{stats.interviewCount}</div>
                    <span className="text-[10px] text-[#4A4A4A] tracking-wider uppercase font-semibold block mt-2">
                      Scheduled calls
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: Tall Narrow Accent Card (AI Tool Quick Access) */}
            <div 
              className="lg:col-span-1"
              style={{ animationDelay: '400ms' }}
            >
              <div className="bento-card-glass h-full flex flex-col justify-between p-7 min-h-[460px] bg-gradient-to-b from-white to-[#B5D5C5]/10">
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-full bg-[#B5D5C5]/30 flex items-center justify-center text-[#2D5A3D] mb-4">
                    <Zap className="w-5 h-5" />
                  </div>
                  <h3 className="text-2xl font-bold tracking-tight">AI Tools Quick Access</h3>
                  <p className="text-sm text-[#4A4A4A] leading-relaxed">
                    Instantly analyze your resume, optimize files, or practice for an upcoming interview. Let the AI coach boost your matching probability.
                  </p>
                </div>
                
                <div className="space-y-3 mt-8">
                  <Link 
                    to="/ai/resume-analyze"
                    className="w-full btn-forest text-xs font-semibold py-3 text-center"
                  >
                    Analyze Resume
                  </Link>
                  <button 
                    onClick={() => setActiveTab('AI Tools')}
                    className="w-full btn-pista-outline text-xs font-semibold py-3 text-center"
                  >
                    View All AI Tools
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Bottom Grid: Recent Applications & Recommended Jobs */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 pt-4">
            
            {/* Recent Applications (Timeline-style) */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between border-b border-[#E0EDE6] pb-4">
                <h2 className="text-2xl font-bold tracking-tight">Recent Applications</h2>
                <button
                  onClick={() => setActiveTab('Applications')}
                  className="text-xs font-semibold text-[#2D5A3D] hover:underline flex items-center group"
                >
                  <span>View All</span>
                  <ChevronRight className="w-4 h-4 ml-0.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>

              {recentApplications.length === 0 ? (
                <div className="bento-card text-center py-10">
                  <p className="text-sm text-[#4A4A4A]">You have not applied for any jobs yet.</p>
                  <Link to="/jobs" className="btn-forest text-xs font-semibold mt-4">
                    Find a Job
                  </Link>
                </div>
              ) : (
                <div className="space-y-1">
                  {recentApplications.map((app) => (
                    <div key={app.id} className="timeline-item">
                      <div className="bento-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <h4 className="text-base font-bold text-[#1A1A1A]">{app.companyName}</h4>
                          <p className="text-sm text-[#4A4A4A] font-medium mt-0.5">{app.jobTitle}</p>
                        </div>
                        <div className="flex items-center space-x-6">
                          {getStatusPill(app.status)}
                          <span className="text-xs font-medium text-[#4A4A4A] opacity-75">
                            {getRelativeDate(app.appliedAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recommended Opportunities */}
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#E0EDE6] pb-4">
                <h2 className="text-2xl font-bold tracking-tight">Recommended</h2>
                <Link to="/jobs" className="text-xs font-semibold text-[#2D5A3D] hover:underline">
                  Browse
                </Link>
              </div>

              {recommendedJobs.length === 0 ? (
                <div className="bento-card text-center py-10">
                  <p className="text-sm text-[#4A4A4A]">No recommended opportunities found.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recommendedJobs.slice(0, 3).map((job) => (
                    <Link
                      key={job.id}
                      to={`/jobs/${job.id}`}
                      className="bento-card p-6 flex flex-col justify-between min-h-[140px] block hover:shadow-lg transition-shadow"
                    >
                      <div>
                        <h4 className="font-bold text-[#1A1A1A] text-sm truncate max-w-[85%]">
                          {job.title}
                        </h4>
                        <p className="text-xs text-[#4A4A4A] mt-1">{job.companyName}</p>
                      </div>
                      <div className="mt-4 flex items-center justify-between text-xs pt-3 border-t border-[#E0EDE6]/60">
                        <span className="text-[#4A4A4A]/80 font-medium">{job.location || 'Remote'}</span>
                        <span className="badge-light-green text-[10px]">
                          {job.employmentType?.replace('_', ' ') || 'Full Time'}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {activeTab === 'Applications' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-[#E0EDE6] pb-6">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Application Tracker</h2>
              <p className="text-sm text-[#4A4A4A] mt-1">Review the latest status updates on your submitted roles.</p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 items-center mb-6">
            <div className="flex-1 relative w-full">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#4A4A4A]" />
              <input
                type="text"
                placeholder="Search by company or role..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E0EDE6] rounded-full text-sm text-[#1A1A1A] focus:outline-none focus:border-[#7AB89A]"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2.5 bg-white border border-[#E0EDE6] rounded-full text-sm text-[#4A4A4A] focus:outline-none focus:border-[#7AB89A] w-full sm:w-48"
            >
              <option value="ALL">All Statuses</option>
              <option value="APPLIED">Applied</option>
              <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
              <option value="OFFERED">Offered</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          {/* List content (Timeline style cards) */}
          <div className="space-y-1">
            {recentApplications
              .filter(app => {
                const matchesSearch = app.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                     app.jobTitle?.toLowerCase().includes(searchTerm.toLowerCase());
                const matchesStatus = filterStatus === 'ALL' || app.status === filterStatus;
                return matchesSearch && matchesStatus;
              })
              .map((app, index) => (
                <div key={app.id} className="timeline-item">
                  <div className="bento-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-lg font-bold text-[#1A1A1A]">{app.companyName}</h4>
                      <p className="text-sm text-[#4A4A4A] font-medium mt-1">{app.jobTitle}</p>
                      <div className="flex items-center space-x-4 mt-2 text-xs text-[#4A4A4A]/70">
                        <span>Applied: {new Date(app.appliedAt).toLocaleDateString()}</span>
                        {app.matchScore && <span>Match: {app.matchScore}%</span>}
                      </div>
                    </div>
                    <div className="flex items-center space-x-6">
                      {getStatusPill(app.status)}
                      <span className="text-xs font-semibold text-[#4A4A4A]">
                        {getRelativeDate(app.appliedAt)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {activeTab === 'Saved Jobs' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-[#E0EDE6] pb-6">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Saved Opportunities</h2>
              <p className="text-sm text-[#4A4A4A] mt-1 font-medium">Opportunities you tracked to apply later.</p>
            </div>
          </div>

          {savedJobs.length === 0 ? (
            <div className="bento-card text-center py-12">
              <p className="text-sm text-[#4A4A4A]">No saved jobs found.</p>
              <Link to="/jobs" className="btn-forest text-xs font-semibold mt-4">
                Browse Job Market
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {savedJobs.map((job) => (
                <div key={job.id} className="bento-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <Link to={`/jobs/${job.id}`} className="hover:text-[#2D5A3D]">
                      <h3 className="text-lg font-bold text-[#1A1A1A]">{job.title}</h3>
                    </Link>
                    <p className="text-sm text-[#4A4A4A] font-medium">{job.companyName}</p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#4A4A4A]/80 pt-1">
                      <span className="flex items-center">
                        <MapPin className="w-3.5 h-3.5 mr-1" />
                        {job.location || 'Remote'}
                      </span>
                      <span className="flex items-center">
                        <DollarSign className="w-3.5 h-3.5 mr-1" />
                        {job.salaryMin && job.salaryMax ? `$${job.salaryMin.toLocaleString()} - $${job.salaryMax.toLocaleString()}` : 'Negotiable'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => handleRemoveSaved(job.id)}
                      className="p-2 hover:bg-[#B5D5C5]/20 rounded-full transition-colors"
                    >
                      <Heart className="w-5 h-5 fill-[#2D5A3D] text-[#2D5A3D]" />
                    </button>
                    <Link
                      to={`/jobs/${job.id}`}
                      className="btn-forest text-xs font-semibold py-2.5 px-4"
                    >
                      Apply Now
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'AI Tools' && (
        <div className="space-y-8">
          <div className="border-b border-[#E0EDE6] pb-6">
            <h2 className="text-3xl font-bold tracking-tight">AI Power Tools</h2>
            <p className="text-sm text-[#4A4A4A] mt-1">Supercharge your job application cycle with smart, automated assistance.</p>
          </div>

          {/* 2x3 Grid on Wide Screens, stacked on mobile */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {aiToolsList.map((tool, index) => (
              <div
                key={tool.name}
                onClick={() => navigate(tool.path)}
                className="ai-tool-card flex flex-col justify-between h-56 animate-fade-slide"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#F7F9F7] border border-[#E0EDE6] flex items-center justify-center text-[#4A4A4A] mb-4">
                    <tool.icon className="w-5 h-5" />
                  </div>
                  <h3 
                    className="text-xl font-bold text-[#1A1A1A]"
                    style={{ fontFamily: "'DM Serif Display', serif" }}
                  >
                    {tool.name}
                  </h3>
                  <p className="text-xs text-[#4A4A4A] mt-2 leading-relaxed">
                    {tool.desc}
                  </p>
                </div>
                <div className="flex items-center text-xs font-semibold text-[#2D5A3D] mt-4 hover:underline">
                  <span>Open Tool</span>
                  <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default SeekerDashboard;