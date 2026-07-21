import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Briefcase, DollarSign, Clock, Heart } from 'lucide-react';
import { format } from 'date-fns';

const JobCard = ({ job }) => {
  const getEmploymentTypeColor = (type) => {
    const colors = {
      'FULL_TIME': 'bg-primary-50 text-primary-650 dark:bg-primary-950/20 dark:text-primary-400 border border-primary-100/50 dark:border-primary-900/30',
      'PART_TIME': 'bg-blue-50 text-blue-650 dark:bg-blue-950/20 dark:text-blue-400 border border-blue-100/50 dark:border-blue-900/30',
      'CONTRACT': 'bg-amber-50 text-amber-650 dark:bg-amber-950/20 dark:text-amber-450 border border-amber-100/50 dark:border-amber-900/30',
      'INTERNSHIP': 'bg-purple-50 text-purple-650 dark:bg-purple-950/20 dark:text-purple-400 border border-purple-100/50 dark:border-purple-900/30',
      'REMOTE': 'bg-indigo-50 text-indigo-650 dark:bg-indigo-950/20 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-900/30'
    };
    return colors[type] || 'bg-secondary-50 text-secondary-600 dark:bg-secondary-900/50 dark:text-secondary-400 border border-secondary-200/50 dark:border-secondary-800/40';
  };

  return (
    <div className="glass-morphism-card p-6 hover:-translate-y-1 hover:shadow-xl hover:border-primary-500/30 transition-all duration-300 flex flex-col justify-between group">
      <div>
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 bg-primary-50 dark:bg-primary-950/20 border border-primary-100/55 dark:border-primary-900/30 rounded-xl flex items-center justify-center flex-shrink-0 shadow-inner">
              <span className="text-xl font-extrabold text-primary-600 dark:text-primary-400">
                {job.companyName?.charAt(0) || 'C'}
              </span>
            </div>
            <div>
              <Link to={`/jobs/${job.id}`}>
                <h3 className="text-base font-bold text-secondary-900 dark:text-white hover:text-primary-650 dark:hover:text-primary-400 transition-colors">
                  {job.title}
                </h3>
              </Link>
              <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 mt-0.5">
                {job.companyName}
              </p>
            </div>
          </div>
          
          <button className="p-2 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-full text-secondary-400 hover:text-red-500 transition-all duration-200 hover:scale-105 active:scale-95 shrink-0 ml-2">
            <Heart className="w-4 h-4" />
          </button>
        </div>
        
        {/* Detail Badges Row */}
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-secondary-500 dark:text-secondary-400">
          <div className="flex items-center">
            <MapPin className="w-3.5 h-3.5 mr-1 text-secondary-400" />
            <span>{job.location || 'Remote'}</span>
          </div>
          <div className="flex items-center">
            <Briefcase className="w-3.5 h-3.5 mr-1 text-secondary-400" />
            <span>{job.experienceRequired || 'Not specified'}</span>
          </div>
          {job.salaryMin && job.salaryMax && (
            <div className="flex items-center text-secondary-650 dark:text-secondary-300 font-bold">
              <DollarSign className="w-3.5 h-3.5 mr-0.5 text-primary-500" />
              <span>${(job.salaryMin / 1000).toFixed(0)}k - ${(job.salaryMax / 1000).toFixed(0)}k</span>
            </div>
          )}
        </div>
      </div>
      
      {/* Footer tags */}
      <div className="mt-5 pt-4 border-t border-secondary-100/50 dark:border-secondary-800/40 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${getEmploymentTypeColor(job.employmentType)}`}>
            {job.employmentType?.replace('_', ' ') || 'Full Time'}
          </span>
          {job.isFeatured && (
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-50 text-amber-650 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-100/50 dark:border-amber-900/30">
              Featured
            </span>
          )}
          {job.skillsRequired && job.skillsRequired.split(',').slice(0, 2).map((skill, index) => (
            <span key={index} className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-secondary-100/50 text-secondary-600 dark:bg-secondary-800/60 dark:text-secondary-400 border border-secondary-200/20 dark:border-secondary-800/30">
              {skill.trim()}
            </span>
          ))}
        </div>
        
        <div className="flex items-center text-[10px] font-semibold text-secondary-400 dark:text-secondary-500">
          <Clock className="w-3 h-3 mr-1" />
          <span>{format(new Date(job.createdAt), 'MMM d, yyyy')}</span>
        </div>
      </div>
    </div>
  );
};

export default JobCard;