import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { jobService } from '../../services/jobService';
import { applicationService } from '../../services/applicationService';
import {
  MapPin, Briefcase, DollarSign, Clock, Calendar,
  Building, Users, Heart, ArrowLeft,
  CheckCircle, AlertCircle, Loader,
  Mail, Phone, Globe, Share2
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    fetchJobDetails();
    if (isAuthenticated) {
      checkApplicationStatus();
    }
  }, [id, isAuthenticated]);

  const fetchJobDetails = async () => {
    setLoading(true);
    try {
      const data = await jobService.getJobById(id);
      setJob(data);
    } catch (error) {
      toast.error('Failed to load job details');
      navigate('/jobs');
    } finally {
      setLoading(false);
    }
  };

  const checkApplicationStatus = async () => {
    try {
      // In production, call API to check if user has applied
      const applications = await applicationService.getMyApplications({ page: 0, size: 100 });
      const applied = applications.content?.some(a => a.jobId === parseInt(id));
      setHasApplied(applied);
    } catch (error) {
      console.error('Failed to check application status');
    }
  };

  const handleApply = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to apply');
      navigate('/login');
      return;
    }

    setApplying(true);
    try {
      await applicationService.applyToJob({ jobId: parseInt(id) });
      setHasApplied(true);
      toast.success('Application submitted successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  const handleSaveJob = () => {
    setIsSaved(!isSaved);
    toast.success(isSaved ? 'Job removed from saved' : 'Job saved successfully!');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: job?.title,
        text: `Check out this job: ${job?.title} at ${job?.companyName}`,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">😕</div>
        <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-2">
          Job not found
        </h3>
        <button
          onClick={() => navigate('/jobs')}
          className="text-primary-600 hover:text-primary-700 dark:text-primary-400"
        >
          Back to jobs
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-secondary-600 dark:text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </button>

      <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                {job.companyName?.charAt(0) || 'C'}
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
                {job.title}
              </h1>
              <p className="text-lg text-secondary-600 dark:text-secondary-400">
                {job.companyName}
              </p>
              <div className="flex flex-wrap gap-3 mt-3">
                <span className="flex items-center text-sm text-secondary-600 dark:text-secondary-400">
                  <MapPin className="w-4 h-4 mr-1" />
                  {job.location || 'Remote'}
                </span>
                <span className="flex items-center text-sm text-secondary-600 dark:text-secondary-400">
                  <Briefcase className="w-4 h-4 mr-1" />
                  {job.experienceRequired || 'Not specified'}
                </span>
                {job.salaryMin && job.salaryMax && (
                  <span className="flex items-center text-sm text-secondary-600 dark:text-secondary-400">
                    <DollarSign className="w-4 h-4 mr-1" />
                    ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}
                  </span>
                )}
                <span className="flex items-center text-sm text-secondary-600 dark:text-secondary-400">
                  <Calendar className="w-4 h-4 mr-1" />
                  Posted {format(new Date(job.createdAt), 'MMM d, yyyy')}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-end space-y-2">
            <div className="flex space-x-2">
              <button
                onClick={handleSaveJob}
                className="p-2 border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
              >
                <Heart className={`w-5 h-5 ${isSaved ? 'fill-red-500 text-red-500' : 'text-secondary-400'}`} />
              </button>
              <button
                onClick={handleShare}
                className="p-2 border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
              >
                <Share2 className="w-5 h-5 text-secondary-400" />
              </button>
            </div>
            <span className="text-xs text-secondary-500 dark:text-secondary-400">
              {job.viewsCount} views
            </span>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-secondary-200 dark:border-secondary-700 pt-6">
          <div className="flex items-center space-x-4">
            <span className={`px-3 py-1 text-sm font-medium rounded-full ${
              job.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
            }`}>
              {job.isActive ? 'Active' : 'Closed'}
            </span>
            <span className="text-sm text-secondary-600 dark:text-secondary-400">
              {job.applicationsCount} applicants
            </span>
          </div>
          
          {isAuthenticated && user?.roles?.includes('SEEKER') && (
            <button
              onClick={handleApply}
              disabled={applying || hasApplied || !job.isActive}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                hasApplied
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 cursor-default'
                  : !job.isActive
                  ? 'bg-secondary-100 text-secondary-500 dark:bg-secondary-700 dark:text-secondary-400 cursor-not-allowed'
                  : 'bg-primary-600 text-white hover:bg-primary-700'
              }`}
            >
              {applying ? (
                <div className="flex items-center">
                  <Loader className="w-4 h-4 mr-2 animate-spin" />
                  Applying...
                </div>
              ) : hasApplied ? (
                <div className="flex items-center">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Applied
                </div>
              ) : (
                'Apply Now'
              )}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6">
            <h2 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
              Job Description
            </h2>
            <div className="prose dark:prose-invert max-w-none">
              <p className="text-secondary-600 dark:text-secondary-400 whitespace-pre-wrap">
                {job.description}
              </p>
            </div>
          </div>

          {job.responsibilities && (
            <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6">
              <h2 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
                Key Responsibilities
              </h2>
              <ul className="space-y-2">
                {job.responsibilities.split('\n').map((item, index) => (
                  <li key={index} className="flex items-start text-secondary-600 dark:text-secondary-400">
                    <span className="mr-2">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {job.requirements && (
            <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6">
              <h2 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
                Requirements
              </h2>
              <ul className="space-y-2">
                {job.requirements.split('\n').map((item, index) => (
                  <li key={index} className="flex items-start text-secondary-600 dark:text-secondary-400">
                    <span className="mr-2">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {job.skillsRequired && (
            <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6">
              <h2 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
                Required Skills
              </h2>
              <div className="flex flex-wrap gap-2">
                {job.skillsRequired.split(',').map((skill, index) => (
                  <span key={index} className="px-3 py-1 bg-secondary-100 dark:bg-secondary-700 text-secondary-700 dark:text-secondary-300 rounded-full text-sm">
                    {skill.trim()}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6">
            <h2 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
              Company Info
            </h2>
            <div className="space-y-3">
              <div className="flex items-center text-secondary-600 dark:text-secondary-400">
                <Building className="w-4 h-4 mr-2" />
                <span>{job.companyName}</span>
              </div>
              {job.company?.industry && (
                <div className="flex items-center text-secondary-600 dark:text-secondary-400">
                  <Briefcase className="w-4 h-4 mr-2" />
                  <span>{job.company.industry}</span>
                </div>
              )}
              {job.company?.size && (
                <div className="flex items-center text-secondary-600 dark:text-secondary-400">
                  <Users className="w-4 h-4 mr-2" />
                  <span>{job.company.size} employees</span>
                </div>
              )}
              {job.company?.website && (
                <a href={job.company.website} target="_blank" rel="noopener noreferrer" className="flex items-center text-primary-600 hover:text-primary-700 dark:text-primary-400">
                  <Globe className="w-4 h-4 mr-2" />
                  Visit Website
                </a>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6">
            <h2 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
              Job Summary
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-secondary-500 dark:text-secondary-400">Employment Type</span>
                <span className="font-medium text-secondary-900 dark:text-white">
                  {job.employmentType?.replace('_', ' ') || 'Not specified'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary-500 dark:text-secondary-400">Experience</span>
                <span className="font-medium text-secondary-900 dark:text-white">
                  {job.experienceRequired || 'Not specified'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary-500 dark:text-secondary-400">Posted</span>
                <span className="font-medium text-secondary-900 dark:text-white">
                  {format(new Date(job.createdAt), 'MMM d, yyyy')}
                </span>
              </div>
              {job.expiryDate && (
                <div className="flex justify-between">
                  <span className="text-secondary-500 dark:text-secondary-400">Expires</span>
                  <span className="font-medium text-secondary-900 dark:text-white">
                    {format(new Date(job.expiryDate), 'MMM d, yyyy')}
                  </span>
                </div>
              )}
            </div>
          </div>

          {isAuthenticated && user?.roles?.includes('SEEKER') && (
            <div className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 rounded-lg border border-primary-200 dark:border-primary-800 p-6">
              <h3 className="font-semibold text-secondary-900 dark:text-white mb-2">
                Ready to Apply?
              </h3>
              <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-4">
                Submit your application and take the next step in your career.
              </p>
              <button
                onClick={handleApply}
                disabled={applying || hasApplied || !job.isActive}
                className="w-full py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {hasApplied ? 'Already Applied' : 'Apply Now'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobDetails;