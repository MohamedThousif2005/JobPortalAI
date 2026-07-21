import React, { useState, useEffect } from 'react';
import { 
  Briefcase, Users, Building, TrendingUp,
  Calendar, CheckCircle, Clock, AlertCircle,
  BarChart3, Download, RefreshCw, Loader2, Sparkles
} from 'lucide-react';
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
        hiringRate: 15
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
      title: 'Active Job Posts',
      value: stats.totalJobs,
      icon: Briefcase,
      color: 'bg-primary-50 text-primary-600 dark:bg-primary-950/20 dark:text-primary-400 border border-primary-100/50 dark:border-primary-900/30',
      change: '+8%'
    },
    {
      title: 'Total Received Apps',
      value: stats.totalApplications,
      icon: Users,
      color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 border border-blue-100/50 dark:border-blue-900/30',
      change: '+12%'
    },
    {
      title: 'Pending Review',
      value: stats.pendingApplications,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-100/50 dark:border-amber-900/30',
      change: '-3%'
    },
    {
      title: 'Conversion Rate',
      value: stats.hiringRate + '%',
      icon: TrendingUp,
      color: 'bg-purple-50 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400 border border-purple-100/50 dark:border-purple-900/30',
      change: '+5%'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Alert status banner */}
      {!isApproved && (
        <div className={`p-4 rounded-2xl flex items-start gap-3 border shadow-sm ${
          user?.status === 'REJECTED' 
            ? 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/20 dark:border-red-900/40 dark:text-red-400' 
            : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900/40 dark:text-amber-450'
        }`}>
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-sm">
              {user?.status === 'REJECTED' ? 'Recruiter Profile Rejected' : 'Profile Pending Moderation'}
            </p>
            <p className="text-xs opacity-90 mt-1 leading-relaxed">
              {user?.status === 'REJECTED' 
                ? 'Your company verification failed. Access to job boards is disabled.' 
                : 'Our moderation team is verifying your corporate credentials. Stats and features are locked until approved.'}
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-secondary-200 dark:border-secondary-800">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-secondary-900 dark:text-white">
            Recruiter Hub
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400 mt-1">
            Post target jobs and manage incoming applicant profiles.
          </p>
        </div>
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <button
            onClick={fetchDashboardData}
            disabled={!isApproved}
            className="btn-outline flex items-center space-x-2 py-2 px-4 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
          <button 
            disabled={!isApproved}
            className={`btn-primary flex items-center space-x-2 py-2 px-4 text-xs font-semibold disabled:opacity-50`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Post Job</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <div key={index} className="glass-morphism-card p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-secondary-500 dark:text-secondary-400 uppercase tracking-wider font-semibold">{stat.title}</p>
                <p className="text-2xl font-extrabold text-secondary-900 dark:text-white mt-1">
                  {stat.value}
                </p>
              </div>
              <div className={`p-3 rounded-xl ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-[10px] font-semibold text-secondary-500 dark:text-secondary-400">
              <span className={stat.change.startsWith('+') ? 'text-green-500' : 'text-red-500'}>{stat.change}</span>
              <span className="ml-1">vs last month</span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Applications Pane */}
      <div className="glass-morphism-card p-6">
        <h2 className="text-lg font-bold text-secondary-900 dark:text-white mb-6">
          Recent Applicants
        </h2>
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-secondary-100 dark:border-secondary-800 text-[11px] uppercase tracking-wider font-bold text-secondary-400 dark:text-secondary-500">
                <th className="pb-3 pr-4">Candidate</th>
                <th className="pb-3 px-4">Job Title</th>
                <th className="pb-3 px-4">Status</th>
                <th className="pb-3 px-4">Match Strength</th>
                <th className="pb-3 px-4">Applied On</th>
                <th className="pb-3 pl-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100/50 dark:divide-secondary-800/40">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary-500 mx-auto" />
                  </td>
                </tr>
              ) : recentApplications.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-sm text-secondary-500">
                    No applications submitted yet.
                  </td>
                </tr>
              ) : (
                recentApplications.slice(0, 8).map((app) => (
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
                    <td className="py-4 px-4">
                      <span className={`badge ${
                        app.status === 'APPLIED' ? 'badge-info' :
                        app.status === 'INTERVIEW_SCHEDULED' ? 'badge-warning' :
                        app.status === 'HIRED' ? 'badge-success' :
                        app.status === 'REJECTED' ? 'badge-danger' :
                        'badge-gray'
                      }`}>
                        {app.status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {app.matchScore ? (
                        <div className="flex items-center space-x-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-primary-500" />
                          <span className={`font-extrabold text-sm ${
                            app.matchScore >= 80 ? 'text-green-600 dark:text-green-400' :
                            app.matchScore >= 60 ? 'text-amber-600 dark:text-amber-450' :
                            'text-red-650 dark:text-red-400'
                          }`}>
                            {app.matchScore}%
                          </span>
                        </div>
                      ) : (
                        <span className="text-secondary-400 text-xs">N/A</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-secondary-400 text-xs font-semibold">
                      {new Date(app.appliedAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 pl-4">
                      <div className="flex items-center justify-center space-x-2">
                        <button 
                          disabled={!isApproved}
                          className="btn-primary py-1 px-3 text-xs font-bold disabled:opacity-50"
                        >
                          Review
                        </button>
                        <button 
                          disabled={!isApproved}
                          className="btn-outline py-1 px-3 text-xs font-bold disabled:opacity-50"
                        >
                          Schedule
                        </button>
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
  );
};

export default RecruiterDashboard;