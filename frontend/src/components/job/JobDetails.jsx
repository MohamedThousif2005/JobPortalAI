import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { jobService } from '../../services/jobService';
import { applicationService } from '../../services/applicationService';
import { 
  MapPin, Briefcase, DollarSign, Clock, Calendar, 
  Building, Users, Share2, Heart, ArrowLeft,
  CheckCircle, AlertCircle, Loader2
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
  }, [id]);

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
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center py-16 max-w-md mx-auto glass-morphism-card space-y-4">
        <div className="text-4xl">😕</div>
        <h3 className="text-lg font-bold text-secondary-900 dark:text-white">
          Role Details Unretrievable
        </h3>
        <button
          onClick={() => navigate('/jobs')}
          className="btn-primary py-2 px-5 text-xs font-bold"
        >
          Return to Boards
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      {/* Back Link */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-xs font-bold text-secondary-500 hover:text-primary-650 dark:hover:text-primary-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-1.5" />
        <span>Back to Directory</span>
      </button>

      {/* Main header block */}
      <div className="glass-morphism-card p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 bg-primary-50 dark:bg-primary-950/20 border border-primary-100/50 dark:border-primary-900/35 rounded-2xl flex items-center justify-center shrink-0 shadow-inner text-primary-650 dark:text-primary-400 font-extrabold text-2xl">
              {job.companyName?.charAt(0) || 'C'}
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl font-extrabold text-secondary-900 dark:text-white leading-tight">
                {job.title}
              </h1>
              <p className="text-base font-bold text-secondary-500 dark:text-secondary-400">
                {job.companyName}
              </p>
              
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-2 text-xs font-semibold text-secondary-500 dark:text-secondary-400">
                <span className="flex items-center">
                  <MapPin className="w-3.5 h-3.5 mr-1 text-secondary-400" />
                  {job.location || 'Remote'}
                </span>
                <span className="flex items-center">
                  <Briefcase className="w-3.5 h-3.5 mr-1 text-secondary-400" />
                  {job.experienceRequired || 'Not specified'}
                </span>
                {job.salaryMin && job.salaryMax && (
                  <span className="flex items-center text-secondary-700 dark:text-secondary-300 font-extrabold">
                    <DollarSign className="w-3.5 h-3.5 mr-0.5 text-primary-500" />
                    ${(job.salaryMin / 1000).toFixed(0)}k - ${(job.salaryMax / 1000).toFixed(0)}k
                  </span>
                )}
                <span className="flex items-center">
                  <Calendar className="w-3.5 h-3.5 mr-1 text-secondary-400" />
                  Posted {format(new Date(job.createdAt), 'MMM d, yyyy')}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 shrink-0 md:self-start">
            <button
              onClick={handleSaveJob}
              className="p-2 border border-secondary-200/50 dark:border-secondary-800 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/20 text-secondary-400 hover:text-red-500 transition-all duration-200"
            >
              <Heart className={`w-4.5 h-4.5 ${isSaved ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
            <button
              onClick={handleShare}
              className="p-2 border border-secondary-200/50 dark:border-secondary-800 rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-900/30 text-secondary-455 hover:text-primary-500 transition-all duration-200"
            >
              <Share2 className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {/* Footer actions inside header */}
        <div className="border-t border-secondary-100/50 dark:border-secondary-800/40 pt-5 flex items-center justify-between">
          <div className="flex items-center space-x-3.5">
            <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
              job.isActive ? 'bg-primary-50 text-primary-650 dark:bg-primary-950/25 dark:text-primary-400 border border-primary-100/40' : 'bg-red-50 text-red-650 dark:bg-red-950/25 dark:text-red-400 border border-red-100/40'
            }`}>
              {job.isActive ? 'Open Role' : 'Closed'}
            </span>
            <span className="text-xs text-secondary-400 font-semibold">
              {job.viewsCount || 0} views • {job.applicationsCount || 0} applications
            </span>
          </div>
          
          {isAuthenticated && user?.roles?.includes('SEEKER') && (
            <button
              onClick={handleApply}
              disabled={applying || hasApplied || !job.isActive}
              className={`py-2 px-6 text-xs font-bold rounded-xl transition-all duration-200 ${
                hasApplied
                  ? 'bg-green-150 text-green-700 dark:bg-green-950/20 dark:text-green-400 cursor-default border border-green-200/40'
                  : !job.isActive
                  ? 'bg-secondary-100 text-secondary-500 dark:bg-secondary-800 cursor-not-allowed border border-secondary-200/40'
                  : 'btn-primary'
              }`}
            >
              {applying ? (
                <div className="flex items-center space-x-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Submitting...</span>
                </div>
              ) : hasApplied ? (
                <div className="flex items-center space-x-1.5">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Applied</span>
                </div>
              ) : (
                'Apply Now'
              )}
            </button>
          )}
        </div>
      </div>

      {/* Grid segments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Descriptions */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Description */}
          <div className="glass-morphism-card p-6">
            <h2 className="text-sm font-bold text-secondary-950 dark:text-white uppercase tracking-wider mb-4">
              Position Overview
            </h2>
            <p className="text-xs font-semibold text-secondary-650 dark:text-secondary-300 leading-relaxed whitespace-pre-wrap">
              {job.description}
            </p>
          </div>

          {/* Responsibilities */}
          {job.responsibilities && (
            <div className="glass-morphism-card p-6">
              <h2 className="text-sm font-bold text-secondary-950 dark:text-white uppercase tracking-wider mb-4">
                Core Responsibilities
              </h2>
              <ul className="space-y-3">
                {job.responsibilities.split('\n').map((item, index) => (
                  <li key={index} className="text-xs font-semibold text-secondary-650 dark:text-secondary-300 flex items-start leading-relaxed">
                    <span className="mr-2 text-primary-500 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Requirements */}
          {job.requirements && (
            <div className="glass-morphism-card p-6">
              <h2 className="text-sm font-bold text-secondary-950 dark:text-white uppercase tracking-wider mb-4">
                Target Requirements
              </h2>
              <ul className="space-y-3">
                {job.requirements.split('\n').map((item, index) => (
                  <li key={index} className="text-xs font-semibold text-secondary-650 dark:text-secondary-300 flex items-start leading-relaxed">
                    <span className="mr-2 text-primary-500 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Skills Required */}
          {job.skillsRequired && (
            <div className="glass-morphism-card p-6">
              <h2 className="text-sm font-bold text-secondary-950 dark:text-white uppercase tracking-wider mb-4">
                Skills Required
              </h2>
              <div className="flex flex-wrap gap-2">
                {job.skillsRequired.split(',').map((skill, index) => (
                  <span key={index} className="px-2.5 py-1 text-xs font-bold rounded-lg bg-secondary-100/60 text-secondary-700 dark:bg-secondary-800/80 dark:text-secondary-300 border border-secondary-200/20">
                    {skill.trim()}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Meta Summary info */}
        <div className="space-y-6">
          
          {/* Company details widget */}
          <div className="glass-morphism-card p-5 space-y-4">
            <h2 className="text-xs font-bold text-secondary-900 dark:text-white uppercase tracking-wider">
              Employer Profile
            </h2>
            <div className="space-y-3 text-xs font-semibold text-secondary-650 dark:text-secondary-305">
              <div className="flex items-center">
                <Building className="w-4 h-4 mr-2.5 text-primary-500" />
                <span>{job.companyName}</span>
              </div>
              {job.company?.industry && (
                <div className="flex items-center">
                  <Briefcase className="w-4 h-4 mr-2.5 text-primary-500" />
                  <span>{job.company.industry}</span>
                </div>
              )}
              {job.company?.size && (
                <div className="flex items-center">
                  <Users className="w-4 h-4 mr-2.5 text-primary-500" />
                  <span>{job.company.size} scale size</span>
                </div>
              )}
            </div>
          </div>

          {/* Summary stats details */}
          <div className="glass-morphism-card p-5 space-y-4">
            <h2 className="text-xs font-bold text-secondary-900 dark:text-white uppercase tracking-wider">
              Job Summary
            </h2>
            <div className="space-y-3.5 text-xs font-semibold text-secondary-650 dark:text-secondary-305">
              <div className="flex justify-between items-center">
                <span className="text-secondary-400">Class</span>
                <span className="font-bold text-secondary-850 dark:text-secondary-150">
                  {job.employmentType?.replace('_', ' ') || 'Full Time'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-secondary-400">Experience</span>
                <span className="font-bold text-secondary-850 dark:text-secondary-150">
                  {job.experienceRequired || 'Not specified'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-secondary-400">Posted</span>
                <span className="font-bold text-secondary-850 dark:text-secondary-150 font-mono">
                  {format(new Date(job.createdAt), 'MMM d, yyyy')}
                </span>
              </div>
              {job.expiryDate && (
                <div className="flex justify-between items-center">
                  <span className="text-secondary-400">Expires</span>
                  <span className="font-bold text-secondary-850 dark:text-secondary-150 font-mono">
                    {format(new Date(job.expiryDate), 'MMM d, yyyy')}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetails;