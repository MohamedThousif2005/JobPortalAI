import React, { useState, useEffect } from 'react';
import { 
  Search, Briefcase, Eye, Edit, 
  Trash2, RefreshCw, Filter, X
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import toast from 'react-hot-toast';

const JobManagement = () => {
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
      setJobs(data.content || []);
    } catch (error) {
      toast.error('Failed to fetch jobs');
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

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.companyName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || 
                         (filterStatus === 'ACTIVE' && job.isActive) ||
                         (filterStatus === 'INACTIVE' && !job.isActive);
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900 dark:text-white">
            Job Management
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            Manage all job postings
          </p>
        </div>
        <button
          onClick={fetchJobs}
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
            placeholder="Search jobs..."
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
          <option value="ALL">All Jobs</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      {/* Jobs Table */}
      <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary-50 dark:bg-secondary-700/50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-medium text-secondary-600 dark:text-secondary-400">Job Title</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-secondary-600 dark:text-secondary-400">Company</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-secondary-600 dark:text-secondary-400">Location</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-secondary-600 dark:text-secondary-400">Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-secondary-600 dark:text-secondary-400">Applications</th>
                <th className="text-center py-3 px-4 text-sm font-medium text-secondary-600 dark:text-secondary-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-8">
                    <div className="spinner mx-auto"></div>
                  </td>
                </tr>
              ) : filteredJobs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-secondary-500 dark:text-secondary-400">
                    No jobs found
                  </td>
                </tr>
              ) : (
                filteredJobs.map((job) => (
                  <tr key={job.id} className="border-t border-secondary-100 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors">
                    <td className="py-3 px-4">
                      <span className="font-medium text-secondary-900 dark:text-white">{job.title}</span>
                    </td>
                    <td className="py-3 px-4 text-secondary-600 dark:text-secondary-400">{job.companyName}</td>
                    <td className="py-3 px-4 text-secondary-600 dark:text-secondary-400">{job.location}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        job.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                      }`}>
                        {job.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-secondary-600 dark:text-secondary-400">{job.applicationsCount}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center space-x-2">
                        <button className="p-1 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded transition-colors">
                          <Eye className="w-4 h-4 text-secondary-400" />
                        </button>
                        <button className="p-1 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded transition-colors">
                          <Edit className="w-4 h-4 text-secondary-400" />
                        </button>
                        <button
                          onClick={() => handleDeleteJob(job.id)}
                          className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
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

export default JobManagement;