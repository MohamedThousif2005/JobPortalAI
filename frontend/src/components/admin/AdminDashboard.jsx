import React, { useState, useEffect } from 'react';
import { 
  Users, Briefcase, Building, TrendingUp, 
  UserPlus, CheckCircle, XCircle, BarChart3,
  Download, RefreshCw, Loader2
} from 'lucide-react';
import { userService } from '../../services/userService';
import { jobService } from '../../services/jobService';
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
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-450 border border-amber-100/50 dark:border-amber-900/30',
      link: '/admin/registrations'
    },
    {
      title: 'Approved Users',
      value: stats.approvedUsers,
      icon: CheckCircle,
      color: 'bg-primary-50 text-primary-600 dark:bg-primary-950/20 dark:text-primary-400 border border-primary-100/50 dark:border-primary-900/30'
    },
    {
      title: 'Rejected Users',
      value: stats.rejectedUsers,
      icon: XCircle,
      color: 'bg-red-50 text-red-650 dark:bg-red-950/20 dark:text-red-400 border border-red-100/50 dark:border-red-900/30'
    },
    {
      title: 'Total Recruiters',
      value: stats.recruitersCount,
      icon: Users,
      color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 border border-blue-100/50 dark:border-blue-900/30'
    },
    {
      title: 'Job Seekers',
      value: stats.jobSeekersCount,
      icon: Users,
      color: 'bg-purple-50 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400 border border-purple-100/50 dark:border-purple-900/30'
    },
    {
      title: 'Corporate Partners',
      value: stats.companiesCount,
      icon: Building,
      color: 'bg-indigo-50 text-indigo-650 dark:bg-indigo-950/20 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-900/30'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-secondary-200 dark:border-secondary-800">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-secondary-900 dark:text-white">
            Admin Administration
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400 mt-1">
            Global snapshot of system utilization and verification logs.
          </p>
        </div>
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <button
            onClick={fetchDashboardData}
            className="btn-outline flex items-center space-x-2 py-2 px-4 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Stats</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((stat, index) => {
          const CardContent = (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-secondary-500 dark:text-secondary-400 uppercase tracking-wider font-semibold">{stat.title}</p>
                <p className="text-3xl font-extrabold text-secondary-900 dark:text-white mt-1">
                  {stat.value.toLocaleString()}
                </p>
              </div>
              <div className={`p-3 rounded-xl ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
          );

          if (stat.link) {
            return (
              <a 
                key={index} 
                href={stat.link} 
                className="glass-morphism-card p-5 hover:-translate-y-0.5 hover:border-amber-500/40 dark:hover:border-amber-500/20 transition-all duration-300 block cursor-pointer group"
              >
                {CardContent}
                <div className="mt-4 text-[10px] font-extrabold text-amber-600 dark:text-amber-400 flex items-center">
                  <span>View Pending Moderation Requests &rarr;</span>
                </div>
              </a>
            );
          }

          return (
            <div key={index} className="glass-morphism-card p-5">
              {CardContent}
            </div>
          );
        })}
      </div>

      {/* Recent Activity Table */}
      <div className="glass-morphism-card p-6">
        <h2 className="text-lg font-bold text-secondary-900 dark:text-white mb-6">
          System Application Logs
        </h2>
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-secondary-100 dark:border-secondary-800 text-[11px] uppercase tracking-wider font-bold text-secondary-400 dark:text-secondary-500">
                <th className="pb-3 pr-4">Candidate</th>
                <th className="pb-3 px-4">Role Title</th>
                <th className="pb-3 px-4">Company</th>
                <th className="pb-3 px-4">Status</th>
                <th className="pb-3 pl-4 text-right">Applied Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100/50 dark:divide-secondary-800/40">
              {loading ? (
                <tr>
                  <td colSpan="5" className="text-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary-500 mx-auto" />
                  </td>
                </tr>
              ) : recentApplications.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-12 text-sm text-secondary-500">
                    No recent applications logged.
                  </td>
                </tr>
              ) : (
                recentApplications.slice(0, 10).map((app) => (
                  <tr key={app.id} className="hover:bg-secondary-50/40 dark:hover:bg-secondary-900/20 transition-all duration-150">
                    <td className="py-4 pr-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-primary-50 dark:bg-primary-950/20 border border-primary-100/50 dark:border-primary-900/30 flex items-center justify-center text-primary-650 dark:text-primary-400 font-bold text-xs">
                          {app.userName?.[0] || 'U'}
                        </div>
                        <span className="font-bold text-secondary-900 dark:text-white text-sm">
                          {app.userName}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-secondary-650 dark:text-secondary-300 text-sm font-medium">
                      {app.jobTitle}
                    </td>
                    <td className="py-4 px-4 text-secondary-500 text-sm">
                      {app.companyName}
                    </td>
                    <td className="py-4 px-4">
                      <span className={`badge ${
                        app.status === 'APPLIED' ? 'badge-info' :
                        app.status === 'INTERVIEW_SCHEDULED' ? 'badge-warning' :
                        app.status === 'HIRED' ? 'badge-success' :
                        'badge-gray'
                      }`}>
                        {app.status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-4 pl-4 text-right text-secondary-400 text-xs font-semibold">
                      {new Date(app.appliedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;