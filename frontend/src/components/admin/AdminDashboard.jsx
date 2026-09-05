import React, { useState, useEffect } from 'react';
import { 
  Users, Briefcase, Building, TrendingUp, 
  UserPlus, CheckCircle, XCircle, BarChart3,
  Download, RefreshCw, Loader2, ShieldCheck,
  ChevronRight, ArrowRight, Activity, FileText
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { userService } from '../../services/userService';
import { applicationService } from '../../services/applicationService';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    pendingRegistrations: 0,
    approvedUsers: 0,
    rejectedUsers: 0,
    recruitersCount: 0,
    jobSeekersCount: 0,
    companiesCount: 0,
    totalUsers: 0
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [adminStats, applications] = await Promise.all([
        userService.getAdminStats(),
        applicationService.getMyApplications({ page: 0, size: 100 }).catch(() => ({ totalElements: 0, content: [] }))
      ]);

      setStats(adminStats);
      setRecentApplications(applications.content || []);
    } catch (error) {
      toast.error('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Pending Approvals',
      value: stats.pendingRegistrations,
      icon: UserPlus,
      link: '/admin/registrations',
      badge: 'Action Required',
      highlight: true
    },
    {
      title: 'Approved Users',
      value: stats.approvedUsers,
      icon: CheckCircle,
      link: '/admin/users'
    },
    {
      title: 'Rejected Users',
      value: stats.rejectedUsers,
      icon: XCircle,
      link: '/admin/users'
    },
    {
      title: 'Total Recruiters',
      value: stats.recruitersCount,
      icon: Users,
      link: '/admin/users'
    },
    {
      title: 'Job Seekers',
      value: stats.jobSeekersCount,
      icon: Users,
      link: '/admin/users'
    },
    {
      title: 'Corporate Partners',
      value: stats.companiesCount,
      icon: Building,
      link: '/admin/companies'
    }
  ];

  const quickNavTools = [
    {
      title: 'Pending Registrations',
      desc: 'Review and approve new recruiter and employer accounts.',
      icon: UserPlus,
      link: '/admin/registrations',
      count: stats.pendingRegistrations
    },
    {
      title: 'User Management',
      desc: 'Manage all candidate, recruiter, and administrator roles.',
      icon: Users,
      link: '/admin/users',
      count: stats.totalUsers || (stats.approvedUsers + stats.pendingRegistrations)
    },
    {
      title: 'Company Directory',
      desc: 'Monitor partner organizations and corporate profiles.',
      icon: Building,
      link: '/admin/companies',
      count: stats.companiesCount
    },
    {
      title: 'Job Moderation',
      desc: 'Inspect open job postings, status, and listings.',
      icon: Briefcase,
      link: '/admin/jobs',
      count: null
    }
  ];

  return (
    <div className="seeker-portal min-h-screen pb-16">
      
      {/* Background Soft Blobs */}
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
            HERO HEADER
        ═══════════════════════════════════ */}
        <div className="bento-card p-8 md:p-10 animate-fade-slide" style={{ animationDelay: '0ms' }}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider mb-4"
                style={{ background: 'rgba(181,213,197,0.4)', color: 'var(--pista-deep)' }}
              >
                <ShieldCheck className="w-4 h-4" />
                ADMINISTRATION PANEL
              </div>
              
              <h1
                className="text-4xl md:text-5xl font-bold tracking-tight text-[#1A1A1A]"
                style={{ fontFamily: "'DM Serif Display', serif" }}
              >
                Admin Control Center
              </h1>
              
              <p className="text-base text-[#4A4A4A] mt-2 max-w-2xl leading-relaxed">
                System-wide overview of user verifications, active corporate partners, candidate logs, and platform health.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
              <button
                onClick={fetchDashboardData}
                className="btn-pista-outline text-xs font-semibold py-2.5 px-4 flex items-center gap-2"
                disabled={loading}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh Stats</span>
              </button>
              
              <Link
                to="/admin/registrations"
                className="btn-forest text-xs font-semibold py-2.5 px-5 flex items-center gap-2"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Pending Approvals ({stats.pendingRegistrations})</span>
              </Link>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════
            STAT METRICS GRID
        ═══════════════════════════════════ */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {statCards.map((stat, i) => {
            const CardContent = (
              <div className="flex flex-col justify-between h-full space-y-3">
                <div className="flex items-center justify-between">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{
                      background: stat.highlight ? 'rgba(217, 119, 6, 0.15)' : 'rgba(181, 213, 197, 0.3)',
                      color: stat.highlight ? '#b45309' : 'var(--forest-green)'
                    }}
                  >
                    <stat.icon className="w-5 h-5" />
                  </div>
                  {stat.badge && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800">
                      {stat.badge}
                    </span>
                  )}
                </div>

                <div>
                  <p
                    className="text-3xl font-extrabold text-[#1A1A1A]"
                    style={{ fontFamily: "'DM Serif Display', serif" }}
                  >
                    {loading ? '...' : stat.value.toLocaleString()}
                  </p>
                  <p className="text-xs text-[#4A4A4A] font-medium mt-1">
                    {stat.title}
                  </p>
                </div>
              </div>
            );

            return (
              <Link
                key={stat.title}
                to={stat.link}
                className="bento-card p-5 animate-fade-slide hover:scale-[1.02] transition-transform duration-200 block"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {CardContent}
              </Link>
            );
          })}
        </div>

        {/* ═══════════════════════════════════
            ADMIN MANAGEMENT NAVIGATION TOOLS
        ═══════════════════════════════════ */}
        <div>
          <div className="flex items-center justify-between mb-6 pb-2 border-b" style={{ borderColor: '#E0EDE6' }}>
            <h2
              className="text-2xl font-bold text-[#1A1A1A]"
              style={{ fontFamily: "'DM Serif Display', serif" }}
            >
              Management Modules
            </h2>
            <span className="text-xs text-[#4A4A4A] font-medium">Quick Navigation</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {quickNavTools.map((tool, i) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.title}
                  to={tool.link}
                  className="ai-tool-card flex flex-col justify-between h-52 animate-fade-slide"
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
                      {tool.count !== null && (
                        <span className="badge-light-green text-xs font-bold">
                          {tool.count} Items
                        </span>
                      )}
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
                    <span>Open Module</span>
                    <ChevronRight className="w-3.5 h-3.5 ml-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* ═══════════════════════════════════
            SYSTEM APPLICATION LOGS TABLE
        ═══════════════════════════════════ */}
        <div className="bento-card p-6 md:p-8 animate-fade-slide" style={{ animationDelay: '300ms' }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b" style={{ borderColor: '#E0EDE6' }}>
            <div>
              <h2
                className="text-2xl font-bold text-[#1A1A1A]"
                style={{ fontFamily: "'DM Serif Display', serif" }}
              >
                System Application Logs
              </h2>
              <p className="text-xs text-[#4A4A4A] mt-1">Real-time candidate submissions and status tracking.</p>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold" style={{ background: 'rgba(181,213,197,0.3)', color: 'var(--forest-green)' }}>
                <Activity className="w-3.5 h-3.5" />
                Live System Feed
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b text-xs uppercase tracking-wider font-bold text-[#4A4A4A]" style={{ borderColor: '#E0EDE6' }}>
                  <th className="pb-3.5 pr-4">Candidate</th>
                  <th className="pb-3.5 px-4">Role Title</th>
                  <th className="pb-3.5 px-4">Company</th>
                  <th className="pb-3.5 px-4">Status</th>
                  <th className="pb-3.5 pl-4 text-right">Applied Date</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: '#E0EDE6' }}>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#2D5A3D]" />
                    </td>
                  </tr>
                ) : recentApplications.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-12 text-sm text-[#4A4A4A]">
                      No recent applications logged in the system.
                    </td>
                  </tr>
                ) : (
                  recentApplications.slice(0, 10).map((app) => (
                    <tr key={app.id} className="hover:bg-white/60 transition-colors">
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-full font-bold text-xs flex items-center justify-center"
                            style={{ background: 'rgba(181,213,197,0.4)', color: 'var(--forest-green)' }}
                          >
                            {app.userName?.[0]?.toUpperCase() || 'U'}
                          </div>
                          <span className="font-bold text-[#1A1A1A] text-sm">
                            {app.userName || 'Candidate'}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-[#1A1A1A] text-sm font-semibold">
                        {app.jobTitle || 'Role'}
                      </td>
                      <td className="py-4 px-4 text-[#4A4A4A] text-sm font-medium">
                        {app.companyName || 'Corporate Partner'}
                      </td>
                      <td className="py-4 px-4">
                        <span className="badge-light-green text-xs font-semibold">
                          {app.status?.replace('_', ' ') || 'APPLIED'}
                        </span>
                      </td>
                      <td className="py-4 pl-4 text-right text-[#4A4A4A] text-xs font-semibold">
                        {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : 'Recent'}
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

export default AdminDashboard;