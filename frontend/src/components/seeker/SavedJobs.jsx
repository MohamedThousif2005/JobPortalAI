import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { jobService } from '../../services/jobService';
import {
  Star, Heart, MapPin, Briefcase, DollarSign,
  Clock, Trash2, RefreshCw, Bookmark
} from 'lucide-react';
import toast from 'react-hot-toast';

const SavedJobs = () => {
  const { user } = useAuth();
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const fetchSavedJobs = async () => {
    setLoading(true);
    try {
      // In production, call API to get saved jobs
      const jobs = await jobService.getFeaturedJobs();
      setSavedJobs(jobs.slice(0, 5));
    } catch (error) {
      toast.error('Failed to load saved jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveSaved = async (jobId) => {
    if (!window.confirm('Remove this job from saved?')) return;
    try {
      // In production, call API to remove saved job
      setSavedJobs(savedJobs.filter(job => job.id !== jobId));
      toast.success('Job removed from saved');
    } catch (error) {
      toast.error('Failed to remove job');
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900 dark:text-white">
            Saved Jobs
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            Your saved job listings
          </p>
        </div>
        <button
          onClick={fetchSavedJobs}
          className="flex items-center space-x-2 px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="spinner"></div>
        </div>
      ) : savedJobs.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700">
          <Bookmark className="w-16 h-16 mx-auto text-secondary-400 mb-4" />
          <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-2">
            No Saved Jobs
          </h3>
          <p className="text-secondary-600 dark:text-secondary-400">
            Start saving jobs you're interested in to track them here
          </p>
          <Link
            to="/jobs"
            className="mt-4 inline-block px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Browse Jobs
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {savedJobs.map((job) => (
            <div key={job.id} className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6 hover:shadow-lg transition-all">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <Link to={`/jobs/${job.id}`} className="hover:text-primary-600 dark:hover:text-primary-400">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">
                      {job.title}
                    </h3>
                  </Link>
                  <p className="text-sm text-secondary-600 dark:text-secondary-400">
                    {job.companyName}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 mt-3">
                    <span className="flex items-center text-sm text-secondary-600 dark:text-secondary-400">
                      <MapPin className="w-4 h-4 mr-1" />
                      {job.location || 'Remote'}
                    </span>
                    <span className="flex items-center text-sm text-secondary-600 dark:text-secondary-400">
                      <Briefcase className="w-4 h-4 mr-1" />
                      {job.employmentType?.replace('_', ' ') || 'Full Time'}
                    </span>
                    {job.salaryMin && job.salaryMax && (
                      <span className="flex items-center text-sm text-secondary-600 dark:text-secondary-400">
                        <DollarSign className="w-4 h-4 mr-1" />
                        ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}
                      </span>
                    )}
                    <span className="flex items-center text-sm text-secondary-600 dark:text-secondary-400">
                      <Clock className="w-4 h-4 mr-1" />
                      Posted {new Date(job.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end space-y-2">
                  <button
                    onClick={() => handleRemoveSaved(job.id)}
                    className="p-2 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <Heart className="w-5 h-5 fill-red-500 text-red-500" />
                  </button>
                  <Link
                    to={`/jobs/${job.id}`}
                    className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedJobs;