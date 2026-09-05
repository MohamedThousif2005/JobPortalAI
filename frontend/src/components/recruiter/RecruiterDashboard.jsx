import React, { useState, useEffect } from 'react';
import { 
  Briefcase, Users, Building, TrendingUp,
  Calendar, CheckCircle, Clock, AlertCircle,
  BarChart3, Download, RefreshCw, Loader2, Sparkles,
  PlusCircle, ChevronRight, UserCheck, ArrowRight,
  Search, ShieldCheck, Mail
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { jobService } from '../../services/jobService';
import { applicationService } from '../../services/applicationService';
import { companyService } from '../../services/companyService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const RecruiterDashboard = () => {
  const { user } = useAuth();
  const isApproved = user?.approved || user?.status === 'APPROVED';

  const [stats, setStats] = useState({
    totalJobs: 0,
    totalApplications: 0,
    totalCompanies: 0,
    pendingApplications: 0,
    interviewsToday: 0,
    hiringRate: 0
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [isApproved]);

  const fetchDashboardData = async () => {
    if (!isApproved) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [jobs, applications, companies] = await Promise.all([
        jobService.getJobs({ page: 0, size: 100 }),
        applicationService.getMyApplications({ page: 0, size: 100 }),
        companyService.getAllCompanies()
      ]);

      setStats({
        totalJobs: jobs.totalElements || 0,
        totalApplications: applications.totalElements || 0,
        totalCompanies: companies.length || 0,
        pendingApplications: applications.content?.filter(a => a.status === 'APPLIED').length || 0,
        interviewsToday: 0,
        hiringRate: 18
      });

      setRecentApplications(applications.content || []);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Active Openings',
      value: stats.totalJobs,
      icon: Briefcase,
      link: '/recruiter/jobs',
      badge: 'Live Jobs'
    },
    {
      title: 'Total Applications',
      value: stats.totalApplications,
      icon: Users,
      link: '/recruiter/applicants',
      badge: 'Received'
    },
    {
      title: 'Pending Review',
      value: stats.pendingApplications,
      icon: Clock,
      link: '/recruiter/applicants',
      badge: 'Action Needed',
      highlight: true
    },
    {
      title: 'Hiring Rate',
      value: stats.hiringRate + '%',
      icon: TrendingUp,
      link: '/recruiter/applicants',
      badge: 'Conversion'
    }
  ];

  const workflowTools = [
    {
      title: 'Post New Job',
      desc: 'Create job descriptions and launch postings to candidates.',
      icon: PlusCircle,
      link: '/recruiter/jobs/post'
    },
    {
      title: 'Manage Listings',
      desc: 'Edit, update status, or close active role requisitions.',
      icon: Briefcase,
      link: '/recruiter/jobs'
    },
    {
      title: 'Candidate Pool',
      desc: 'Evaluate applicant profiles, resumes, and AI match scores.',
      icon: Users,
      link: '/recruiter/applicants'
    },
    {
      title: 'Interview Scheduler',
      desc: 'Organize candidate interview schedules and meeting links.',
      icon: Calendar,
      link: '/recruiter/interviews'
    }
  ];

  return (
    <div className="seeker-portal min-h-screen pb-16">
      
      {/* Soft Background Blobs */}
      <div
        className="absolute top-[-100px] right-[-100px] w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(181,213,197,0.3) 0%, transparent 70%)' }}
      />
      <div
        className="absolute top-[400px] left-[-100px] w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(181,213,197,0.18) 0%, transparent 70%)' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8 relative">

        {/* ═══════════════════════════════════
            MODERATION STATUS ALERT (IF ANY)
        ═══════════════════════════════════ */}
        {!isApproved && (
          <div 
            className="bento-card p-6 border animate-fade-slide"
            style={{
              background: user?.status === 'REJECTED' ? 'rgba(254, 226, 226, 0.6)' : 'rgba(254, 243, 199, 0.6)',
              borderColor: user?.status === 'REJECTED' ? '#fca5a5' : '#fcd34d'
            }}
          >
            <div className="flex items-start gap-4">
              <div className={`p-2.5 rounded-xl ${user?.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>
                <AlertCircle className="w-6 h-6 flex-shrink-0" />
              </div>
              <div>
                <h3 className={`text-base font-bold ${user?.status === 'REJECTED' ? 'text-red-900' : 'text-amber-900'}`}>
                  {user?.status === 'REJECTED' ? 'Recruiter Verification Failed' : 'Account Under Moderation'}
                </h3>
                <p className={`text-xs mt-1 leading-relaxed ${user?.status === 'REJECTED' ? 'text-red-700' : 'text-amber-800'}`}>
                  {user?.status === 'REJECTED'
                    ? 'Your corporate registration request was rejected by admin. Please contact support to review.'
                    : 'Our moderation team is validating your recruiter credentials. Job posting and candidate tools will unlock upon admin approval.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════
            HERO HEADER
        ═══════════════════════════════════ */}
        <div className="bento-card p-8 md:p-10 animate-fade-slide" style={{ animationDelay: '0ms' }}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider mb-4"
                style={{ background: 'rgba(181,213,197,0.4)', color: 'var(--pista-deep)' }}
              >
                <Building className="w-4 h-4" />
                RECRUITER PORTAL
              </div>

              <h1
                className="text-4xl md:text-5xl font-bold tracking-tight text-[#1A1A1A]"
                style={{ fontFamily: "'DM Serif Display', serif" }}
              >
                Recruiter Hub
              </h1>

              <p className="text-base text-[#4A4A4A] mt-2 max-w-2xl leading-relaxed">
                Publish high-visibility position requisitions, review candidate match scores, and streamline your recruitment pipeline.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
              <button
                onClick={fetchDashboardData}
                className="btn-pista-outline text-xs font-semibold py-2.5 px-4 flex items-center gap-2"
                disabled={loading || !isApproved}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh Hub</span>
              </button>

              <Link
                to="/recruiter/jobs/post"
                className={`btn-forest text-xs font-semibold py-2.5 px-5 flex items-center gap-2 ${!isApproved ? 'opacity-50 pointer-events-none' : ''}`}
              >
                <PlusCircle className="w-4 h-4" />
                <span>Post New Job</span>
              </Link>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════
            STAT METRICS GRID
        ═══════════════════════════════════ */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {statCards.map((stat, i) => (
            <Link
              key={stat.title}
              to={stat.link}
              className="bento-card p-6 animate-fade-slide hover:scale-[1.02] transition-transform duration-200 block"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex flex-col justify-between h-full space-y-4">
                <div className="flex items-center justify-between">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{
                      background: stat.highlight ? 'rgba(217, 119, 6, 0.15)' : 'rgba(181, 213, 197, 0.3)',
                      color: stat.highlight ? '#b45309' : 'var(--forest-green)'
                    }}
                  >
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#E0EDE6] text-[#2D5A3D]">
                    {stat.badge}
                  </span>
                </div>

                <div>
                  <p
                    className="text-3xl md:text-4xl font-extrabold text-[#1A1A1A]"
                    style={{ fontFamily: "'DM Serif Display', serif" }}
                  >
                    {loading ? '...' : stat.value}
                  </p>
                  <p className="text-xs text-[#4A4A4A] font-semibold mt-1">
                    {stat.title}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* ═══════════════════════════════════
            RECRUITMENT WORKFLOW MODULES
        ═══════════════════════════════════ */}
        <div>
          <div className="flex items-center justify-between mb-6 pb-2 border-b" style={{ borderColor: '#E0EDE6' }}>
            <h2
              className="text-2xl font-bold text-[#1A1A1A]"
              style={{ fontFamily: "'DM Serif Display', serif" }}
            >
              Recruitment Suite
            </h2>
            <span className="text-xs text-[#4A4A4A] font-medium">Core Workflows</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {workflowTools.map((tool, i) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.title}
                  to={isApproved ? tool.link : '#'}
                  className={`ai-tool-card flex flex-col justify-between h-52 animate-fade-slide ${!isApproved ? 'opacity-50 cursor-not-allowed' : ''}`}
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center"
                        style={{ background: '#F7F9F7', border: '1px solid #E0EDE6' }}
                      >
                        <Icon className="w-5 h-5 text-[#4A4A4A]" />
                      </div>
                    </div>

                    <h3
                      className="text-lg font-bold text-[#1A1A1A]"
                      style={{ fontFamily: "'DM Serif Display', serif" }}
                    >
                      {tool.title}
                    </h3>
                    <p className="text-xs text-[#4A4A4A] mt-2 leading-relaxed">
                      {tool.desc}
                    </p>
                  </div>

                  <div className="flex items-center text-xs font-semibold mt-4" style={{ color: 'var(--forest-green)' }}>
                    <span>Launch Action</span>
                    <ChevronRight className="w-3.5 h-3.5 ml-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* ═══════════════════════════════════
            RECENT APPLICANTS TABLE
        ═══════════════════════════════════ */}
        <div className="bento-card p-6 md:p-8 animate-fade-slide" style={{ animationDelay: '300ms' }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b" style={{ borderColor: '#E0EDE6' }}>
            <div>
              <h2
                className="text-2xl font-bold text-[#1A1A1A]"
                style={{ fontFamily: "'DM Serif Display', serif" }}
              >
                Recent Candidate Submissions
              </h2>
              <p className="text-xs text-[#4A4A4A] mt-1">Review incoming applicant submissions across active job requisitions.</p>
            </div>

            <Link
              to="/recruiter/applicants"
              className="btn-pista-outline text-xs font-semibold py-2 px-4 flex items-center gap-1.5 self-start sm:self-auto"
            >
              <span>View All Applicants</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b text-xs uppercase tracking-wider font-bold text-[#4A4A4A]" style={{ borderColor: '#E0EDE6' }}>
                  <th className="pb-3.5 pr-4">Candidate</th>
                  <th className="pb-3.5 px-4">Applied Position</th>
                  <th className="pb-3.5 px-4">Match Score</th>
                  <th className="pb-3.5 px-4">Status</th>
                  <th className="pb-3.5 px-4">Applied Date</th>
                  <th className="pb-3.5 pl-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: '#E0EDE6' }}>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#2D5A3D]" />
                    </td>
                  </tr>
                ) : recentApplications.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-sm text-[#4A4A4A]">
                      No active job applications submitted yet.
                    </td>
                  </tr>
                ) : (
                  recentApplications.slice(0, 8).map((app) => (
                    <tr key={app.id} className="hover:bg-white/60 transition-colors">
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-full font-bold text-xs flex items-center justify-center"
                            style={{ background: 'rgba(181,213,197,0.4)', color: 'var(--forest-green)' }}
                          >
                            {app.userName?.[0]?.toUpperCase() || 'C'}
                          </div>
                          <span className="font-bold text-[#1A1A1A] text-sm">
                            {app.userName || 'Candidate'}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-[#1A1A1A] text-sm font-semibold">
                        {app.jobTitle || 'Requisition'}
                      </td>
                      <td className="py-4 px-4">
                        {app.matchScore ? (
                          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E0EDE6] text-[#2D5A3D] text-xs font-extrabold">
                            <Sparkles className="w-3 h-3" />
                            <span>{app.matchScore}%</span>
                          </div>
                        ) : (
                          <span className="text-xs text-[#4A4A4A]">Evaluating</span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className="badge-light-green text-xs font-semibold">
                          {app.status?.replace('_', ' ') || 'APPLIED'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-[#4A4A4A] text-xs font-semibold">
                        {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : 'Recent'}
                      </td>
                      <td className="py-4 pl-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <Link
                            to="/recruiter/applicants"
                            className="btn-forest py-1.5 px-3 text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Review</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default RecruiterDashboard;