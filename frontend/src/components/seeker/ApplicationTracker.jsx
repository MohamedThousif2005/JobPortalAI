import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { applicationService } from '../../services/applicationService';
import {
  Briefcase, Calendar, Clock, CheckCircle,
  XCircle, AlertCircle, Search, Filter,
  RefreshCw, ChevronDown, ChevronUp
} from 'lucide-react';
import toast from 'react-hot-toast';

const ApplicationTracker = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const data = await applicationService.getMyApplications({ page: 0, size: 100 });
      setApplications(data.content || []);
    } catch (error) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      'APPLIED': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      'REVIEWED': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      'SHORTLISTED': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      'INTERVIEW_SCHEDULED': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      'INTERVIEWED': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      'OFFERED': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
      'HIRED': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      'REJECTED': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      'WITHDRAWN': 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'APPLIED':
      case 'REVIEWED':
        return <Clock className="w-4 h-4" />;
      case 'SHORTLISTED':
        return <AlertCircle className="w-4 h-4" />;
      case 'INTERVIEW_SCHEDULED':
      case 'INTERVIEWED':
        return <Calendar className="w-4 h-4" />;
      case 'OFFERED':
      case 'HIRED':
        return <CheckCircle className="w-4 h-4" />;
      case 'REJECTED':
      case 'WITHDRAWN':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const filteredApplications = applications.filter(app => {
    const matchesSearch = app.jobTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.companyName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || app.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const statusOptions = [
    'ALL',
    'APPLIED',
    'REVIEWED',
    'SHORTLISTED',
    'INTERVIEW_SCHEDULED',
    'INTERVIEWED',
    'OFFERED',
    'HIRED',
    'REJECTED',
    'WITHDRAWN'
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900 dark:text-white">
            Application Tracker
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            Track the status of all your job applications
          </p>
        </div>
        <button
          onClick={fetchApplications}
          className="flex items-center space-x-2 px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary-400" />
          <input
            type="text"
            placeholder="Search applications..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-800 dark:text-white"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-800 dark:text-white"
        >
          {statusOptions.map(status => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </div>

      {/* Applications List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="spinner"></div>
        </div>
      ) : filteredApplications.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700">
          <Briefcase className="w-16 h-16 mx-auto text-secondary-400 mb-4" />
          <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-2">
            No Applications Found
          </h3>
          <p className="text-secondary-600 dark:text-secondary-400">
            {searchTerm || filterStatus !== 'ALL' 
              ? 'Try adjusting your filters' 
              : 'Start applying to jobs to track them here'}
          </p>
          {!searchTerm && filterStatus === 'ALL' && (
            <button
              onClick={() => navigate('/jobs')}
              className="mt-4 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Browse Jobs
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApplications.map((app) => (
            <div key={app.id} className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 overflow-hidden">
              <div 
                className="p-6 cursor-pointer hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors"
                onClick={() => setExpandedId(expandedId === app.id ? null : app.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">
                        {app.jobTitle}
                      </h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full flex items-center space-x-1 ${getStatusBadge(app.status)}`}>
                        {getStatusIcon(app.status)}
                        <span>{app.status}</span>
                      </span>
                    </div>
                    <p className="text-sm text-secondary-600 dark:text-secondary-400">
                      {app.companyName}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-secondary-500 dark:text-secondary-400">
                      <span className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        Applied: {new Date(app.appliedAt).toLocaleDateString()}
                      </span>
                      {app.matchScore && (
                        <span className={`flex items-center font-medium ${
                          app.matchScore >= 80 ? 'text-green-600 dark:text-green-400' :
                          app.matchScore >= 60 ? 'text-yellow-600 dark:text-yellow-400' :
                          'text-red-600 dark:text-red-400'
                        }`}>
                          Match: {app.matchScore}%
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="p-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors">
                      {expandedId === app.id ? (
                        <ChevronUp className="w-5 h-5 text-secondary-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-secondary-400" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {expandedId === app.id && (
                <div className="border-t border-secondary-200 dark:border-secondary-700 p-6 bg-secondary-50 dark:bg-secondary-700/30">
                  <div className="space-y-4">
                    {app.coverLetter && (
                      <div>
                        <h4 className="text-sm font-semibold text-secondary-700 dark:text-secondary-300 mb-1">
                          Cover Letter
                        </h4>
                        <p className="text-sm text-secondary-600 dark:text-secondary-400">
                          {app.coverLetter}
                        </p>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-semibold text-secondary-700 dark:text-secondary-300 mb-1">
                          Application ID
                        </h4>
                        <p className="text-sm text-secondary-600 dark:text-secondary-400">#{app.id}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-secondary-700 dark:text-secondary-300 mb-1">
                          Last Updated
                        </h4>
                        <p className="text-sm text-secondary-600 dark:text-secondary-400">
                          {new Date(app.updatedAt).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    {app.status === 'INTERVIEW_SCHEDULED' && (
                      <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                        <p className="text-sm text-yellow-800 dark:text-yellow-300 flex items-center">
                          <Calendar className="w-4 h-4 mr-2" />
                          Interview scheduled! Check your email for details.
                        </p>
                      </div>
                    )}

                    {app.status === 'OFFERED' && (
                      <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                        <p className="text-sm text-green-800 dark:text-green-300 flex items-center">
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Congratulations! You have received an offer.
                        </p>
                      </div>
                    )}

                    <div className="flex space-x-2 pt-2">
                      <button className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
                        View Job
                      </button>
                      {app.status === 'INTERVIEW_SCHEDULED' && (
                        <button className="px-4 py-2 text-sm border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors">
                          Join Interview
                        </button>
                      )}
                      {app.status === 'OFFERED' && (
                        <button className="px-4 py-2 text-sm border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors">
                          Review Offer
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ApplicationTracker;