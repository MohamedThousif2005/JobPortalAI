import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { applicationService } from '../../services/applicationService';
import { jobService } from '../../services/jobService';
import {
  Users, Search, Filter, Calendar, Mail,
  CheckCircle, XCircle, Clock, Eye,
  Download, RefreshCw, User, Briefcase,
  Star, MessageSquare, Calendar as CalendarIcon
} from 'lucide-react';
import toast from 'react-hot-toast';

const ApplicantList = () => {
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get('jobId');
  const { user } = useAuth();
  
  const [applicants, setApplicants] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(jobId || '');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  useEffect(() => {
    fetchData();
  }, [selectedJob]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch all jobs for this recruiter
      const jobsData = await jobService.getJobs({ page: 0, size: 100 });
      const recruiterJobs = jobsData.content?.filter(j => 
        j.postedBy === user?.email || j.postedBy === user?.id
      ) || [];
      setJobs(recruiterJobs);

      // Fetch applicants for selected job
      if (selectedJob) {
        const applicantsData = await applicationService.getApplicationsByJob(selectedJob, { page: 0, size: 100 });
        setApplicants(applicantsData.content || []);
      } else {
        // Fetch all applicants for all jobs
        const allApplicants = [];
        for (const job of recruiterJobs) {
          const data = await applicationService.getApplicationsByJob(job.id, { page: 0, size: 100 });
          allApplicants.push(...(data.content || []));
        }
        setApplicants(allApplicants);
      }
    } catch (error) {
      toast.error('Failed to load applicants');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (applicationId, status) => {
    try {
      await applicationService.updateApplicationStatus(applicationId, status);
      toast.success('Application status updated successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const filteredApplicants = applicants.filter(applicant => {
    const matchesSearch = applicant.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         applicant.jobTitle?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || applicant.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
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
        return <Clock className="w-4 h-4" />;
      case 'INTERVIEW_SCHEDULED':
        return <CalendarIcon className="w-4 h-4" />;
      case 'HIRED':
        return <CheckCircle className="w-4 h-4" />;
      case 'REJECTED':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const statusOptions = [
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
            Applicants
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            Review and manage job applicants
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={fetchData}
            className="flex items-center space-x-2 px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary-400" />
          <input
            type="text"
            placeholder="Search applicants..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-800 dark:text-white"
          />
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            className="px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-800 dark:text-white"
          >
            <option value="">All Jobs</option>
            {jobs.map(job => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-800 dark:text-white"
          >
            <option value="ALL">All Status</option>
            {statusOptions.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Applicants Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="spinner"></div>
        </div>
      ) : filteredApplicants.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-16 h-16 mx-auto text-secondary-400 mb-4" />
          <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-2">
            No Applicants Found
          </h3>
          <p className="text-secondary-600 dark:text-secondary-400">
            {selectedJob ? 'This job has no applicants yet' : 'No applicants for any of your jobs'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredApplicants.map((applicant) => (
            <div key={applicant.id} className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6 hover:shadow-lg transition-all">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-lg font-bold text-primary-600 dark:text-primary-400">
                      {applicant.userName?.[0] || 'U'}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">
                      {applicant.userName || 'Anonymous'}
                    </h3>
                    <p className="text-sm text-secondary-600 dark:text-secondary-400">
                      Applied for: {applicant.jobTitle}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                      <span className="flex items-center text-sm text-secondary-600 dark:text-secondary-400">
                        <Calendar className="w-4 h-4 mr-1" />
                        {new Date(applicant.appliedAt).toLocaleDateString()}
                      </span>
                      {applicant.matchScore && (
                        <span className={`flex items-center text-sm font-medium ${
                          applicant.matchScore >= 80 ? 'text-green-600 dark:text-green-400' :
                          applicant.matchScore >= 60 ? 'text-yellow-600 dark:text-yellow-400' :
                          'text-red-600 dark:text-red-400'
                        }`}>
                          <Star className="w-4 h-4 mr-1" />
                          {applicant.matchScore}% match
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-start md:items-end space-y-2 mt-4 md:mt-0">
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 text-sm font-medium rounded-full flex items-center space-x-1 ${getStatusColor(applicant.status)}`}>
                      {getStatusIcon(applicant.status)}
                      <span>{applicant.status}</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={applicant.status}
                      onChange={(e) => handleUpdateStatus(applicant.id, e.target.value)}
                      className="px-3 py-1 text-sm border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white"
                    >
                      {statusOptions.map(status => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                    <button className="p-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors">
                      <Eye className="w-4 h-4 text-secondary-400" />
                    </button>
                    <button className="p-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors">
                      <Mail className="w-4 h-4 text-secondary-400" />
                    </button>
                    <button className="p-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors">
                      <MessageSquare className="w-4 h-4 text-secondary-400" />
                    </button>
                  </div>
                </div>
              </div>

              {applicant.coverLetter && (
                <div className="mt-4 pt-4 border-t border-secondary-200 dark:border-secondary-700">
                  <p className="text-sm text-secondary-600 dark:text-secondary-400">
                    <span className="font-medium">Cover Letter:</span> {applicant.coverLetter.substring(0, 150)}...
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ApplicantList;