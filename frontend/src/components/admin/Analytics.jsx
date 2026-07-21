import React, { useState, useEffect } from 'react';
import {
  BarChart3, Users, Briefcase, Building,
  TrendingUp, TrendingDown, RefreshCw,
  Download, Calendar
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { userService } from '../../services/userService';
import { jobService } from '../../services/jobService';
import { applicationService } from '../../services/applicationService';
import toast from 'react-hot-toast';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalJobs: 0,
    totalCompanies: 0,
    totalApplications: 0,
    growthRate: 0
  });

  const [monthlyData, setMonthlyData] = useState({
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    users: [65, 59, 80, 81, 56, 55],
    jobs: [28, 48, 40, 19, 86, 27],
    applications: [40, 45, 50, 55, 60, 65]
  });

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      const [users, jobs, applications] = await Promise.all([
        userService.getAllUsers(),
        jobService.getJobs({ page: 0, size: 100 }),
        applicationService.getMyApplications({ page: 0, size: 100 })
      ]);

      setStats({
        totalUsers: users.length || 0,
        totalJobs: jobs.totalElements || 0,
        totalCompanies: 0,
        totalApplications: applications.totalElements || 0,
        growthRate: 12.5
      });
    } catch (error) {
      toast.error('Failed to fetch analytics data');
    } finally {
      setLoading(false);
    }
  };

  const barChartData = {
    labels: monthlyData.labels,
    datasets: [
      {
        label: 'Users',
        data: monthlyData.users,
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1
      },
      {
        label: 'Jobs',
        data: monthlyData.jobs,
        backgroundColor: 'rgba(34, 197, 94, 0.5)',
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 1
      },
      {
        label: 'Applications',
        data: monthlyData.applications,
        backgroundColor: 'rgba(234, 179, 8, 0.5)',
        borderColor: 'rgba(234, 179, 8, 1)',
        borderWidth: 1
      }
    ]
  };

  const doughnutData = {
    labels: ['Applied', 'Interview', 'Hired', 'Rejected'],
    datasets: [
      {
        data: [45, 25, 15, 15],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(234, 179, 8, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(239, 68, 68, 0.8)'
        ],
        borderColor: [
          'rgba(59, 130, 246, 1)',
          'rgba(234, 179, 8, 1)',
          'rgba(34, 197, 94, 1)',
          'rgba(239, 68, 68, 1)'
        ],
        borderWidth: 1
      }
    ]
  };

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-blue-500',
      change: '+12%',
      trend: 'up'
    },
    {
      title: 'Total Jobs',
      value: stats.totalJobs,
      icon: Briefcase,
      color: 'bg-green-500',
      change: '+8%',
      trend: 'up'
    },
    {
      title: 'Companies',
      value: stats.totalCompanies,
      icon: Building,
      color: 'bg-purple-500',
      change: '+5%',
      trend: 'up'
    },
    {
      title: 'Applications',
      value: stats.totalApplications,
      icon: BarChart3,
      color: 'bg-orange-500',
      change: '+15%',
      trend: 'up'
    }
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900 dark:text-white">
            Analytics Dashboard
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            Platform analytics and insights
          </p>
        </div>
        <div className="flex space-x-3">
          <button className="flex items-center space-x-2 px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors">
            <Calendar className="w-4 h-4" />
            <span>Last 6 months</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600 dark:text-secondary-400">{stat.title}</p>
                <p className="text-2xl font-bold text-secondary-900 dark:text-white mt-1">
                  {stat.value.toLocaleString()}
                </p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              {stat.trend === 'up' ? (
                <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
              )}
              <span className={stat.trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                {stat.change}
              </span>
              <span className="text-secondary-500 dark:text-secondary-400 ml-2">from last month</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6">
          <h2 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
            Platform Growth
          </h2>
          <Bar data={barChartData} options={{
            responsive: true,
            plugins: {
              legend: {
                position: 'top',
                labels: {
                  color: document.documentElement.classList.contains('dark') ? '#94a3b8' : '#64748b'
                }
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                grid: {
                  color: document.documentElement.classList.contains('dark') ? '#1e293b' : '#e2e8f0'
                }
              },
              x: {
                grid: {
                  display: false
                }
              }
            }
          }} />
        </div>

        {/* Doughnut Chart */}
        <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6">
          <h2 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
            Application Status
          </h2>
          <div className="h-64 flex items-center justify-center">
            <Doughnut data={doughnutData} options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: {
                    color: document.documentElement.classList.contains('dark') ? '#94a3b8' : '#64748b'
                  }
                }
              }
            }} />
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-6 bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6">
        <h2 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
          Recent Activity
        </h2>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="flex items-center justify-between py-3 border-b border-secondary-100 dark:border-secondary-700 last:border-0">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                  <span className="text-sm font-medium text-primary-600 dark:text-primary-400">JD</span>
                </div>
                <div>
                  <p className="text-sm text-secondary-900 dark:text-white">
                    John Doe applied for <span className="font-medium">Software Engineer</span>
                  </p>
                  <p className="text-xs text-secondary-500 dark:text-secondary-400">2 minutes ago</p>
                </div>
              </div>
              <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                Applied
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Analytics;