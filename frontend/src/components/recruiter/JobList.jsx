import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { jobService } from '../../services/jobService';
import {
  Briefcase, MapPin, Calendar, Users, Eye,
  Edit, Trash2, Plus, Search, Filter,
  RefreshCw, MoreVertical, CheckCircle, XCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const JobList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const data = await jobService.getJobs({ page: 0, size: 100 });
      // Filter jobs posted by this recruiter
      const recruiterJobs = data.content?.filter(job => 
        job.postedBy === user?.email || job.postedBy === user?.id
      ) || [];
      setJobs(recruiterJobs);
    } catch (error) {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;
    try {
      await jobService.deleteJob(id);
      toast.success('Job deleted successfully');
      fetchJobs();
    } catch (error) {
      toast.error('Failed to delete job');
    }
  };

  const handleToggleStatus = async (job) => {
    try {
      await jobService.updateJob(job.id, { ...job, isActive: !job.isActive });
      toast.success(`Job ${job.isActive ? 'deactivated' : 'activated'} successfully`);
      fetchJobs();
    } catch (error) {
      toast.error('Failed to update job status');
    }
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.companyName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || 
                         (filterStatus === 'ACTIVE' && job.isActive) ||
                         (filterStatus === 'INACTIVE' && !job.isActive);
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (isActive) => {
    if (isActive) {
      return (
        <span className="flex items-center text-green-600 dark:text-green-400">
          <CheckCircle className="w-4 h-4 mr-1" />
          Active
        </span>
      );
    }
    return (
      <span className="flex items-center text-red-600 dark:text-red-400">
        <XCircle className="w-4 h-4 mr-1" />
        Inactive
      </span>
    );
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900 dark:text-white">
            My Job Postings
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            Manage your job listings and track applications
          </p>
        </div>
        <button
          onClick={() => navigate('/recruiter/jobs/post')}
          className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Post New Job</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary-400" />
          <input
            type="text"
            placeholder="Search jobs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-800 dark:text-white"
          />
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-800 dark:text-white"
          >
            <option value="ALL">All Jobs</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          <button
            onClick={fetchJobs}
            className="p-2 border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Job Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="spinner"></div>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="text-center py-12">
          <Briefcase className="w-16 h-16 mx-auto text-secondary-400 mb-4" />
          <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-2">
            No Jobs Posted Yet
          </h3>
          <p className="text-secondary-600 dark:text-secondary-400">
            Start by posting your first job to find the perfect candidate.
          </p>
          <button
            onClick={() => navigate('/recruiter/jobs/post')}
            className="mt-4 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Post a Job
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredJobs.map((job) => (
            <div key={job.id} className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6 hover:shadow-lg transition-all">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Briefcase className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div className="flex-1">
                      <Link to={`/jobs/${job.id}`} className="hover:text-primary-600 dark:hover:text-primary-400">
                        <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">
                          {job.title}
                        </h3>
                      </Link>
                      <p className="text-sm text-secondary-600 dark:text-secondary-400">
                        {job.companyName}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 mt-2">
                        <span className="flex items-center text-sm text-secondary-600 dark:text-secondary-400">
                          <MapPin className="w-4 h-4 mr-1" />
                          {job.location || 'Remote'}
                        </span>
                        <span className="flex items-center text-sm text-secondary-600 dark:text-secondary-400">
                          <Users className="w-4 h-4 mr-1" />
                          {job.applicationsCount || 0} applicants
                        </span>
                        <span className="flex items-center text-sm text-secondary-600 dark:text-secondary-400">
                          <Eye className="w-4 h-4 mr-1" />
                          {job.viewsCount || 0} views
                        </span>
                        <span className="flex items-center text-sm text-secondary-600 dark:text-secondary-400">
                          <Calendar className="w-4 h-4 mr-1" />
                          {new Date(job.createdAt).toLocaleDateString()}
                        </span>
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-400">
                          {job.employmentType?.replace('_', ' ') || 'Full Time'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end space-y-2 ml-4">
                  <div className="flex space-x-2">
                    <Link
                      to={`/recruiter/jobs/${job.id}/edit`}
                      className="p-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4 text-secondary-400" />
                    </Link>
                    <button
                      onClick={() => handleToggleStatus(job)}
                      className="p-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors"
                    >
                      {job.isActive ? (
                        <XCircle className="w-4 h-4 text-red-400" />
                      ) : (
                        <CheckCircle className="w-4 h-4 text-green-400" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDeleteJob(job.id)}
                      className="p-2 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                  <div className="flex items-center space-x-3">
                    {getStatusBadge(job.isActive)}
                    <Link
                      to={`/recruiter/applicants?jobId=${job.id}`}
                      className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
                    >
                      View Applicants
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobList;