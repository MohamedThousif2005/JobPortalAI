import React, { useState } from 'react';
import { Filter, X } from 'lucide-react';

const JobFilters = ({ filters, onFilterChange, onClearFilters }) => {
  const [isOpen, setIsOpen] = useState(false);

  const employmentTypes = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'REMOTE'];
  const experienceLevels = ['Entry Level', 'Mid Level', 'Senior Level', 'Lead', 'Director'];

  const handleChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    onClearFilters();
    setIsOpen(false);
  };

  return (
    <div className="relative">
      {/* Mobile Filter Toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden flex items-center justify-center space-x-2 w-full px-4 py-3 bg-white dark:bg-secondary-800 border border-secondary-300 dark:border-secondary-750 rounded-2xl font-bold text-sm text-secondary-700 dark:text-white"
      >
        <Filter className="w-4 h-4 text-primary-500" />
        <span>Configure Filters</span>
        {Object.values(filters).some(v => v) && (
          <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></span>
        )}
      </button>

      {/* Filter panel */}
      <div className={`
        ${isOpen ? 'block' : 'hidden'} 
        lg:block absolute lg:relative z-20 mt-3 lg:mt-0 w-full lg:w-72
        glass-morphism-card p-5 space-y-5
      `}>
        <div className="flex items-center justify-between lg:hidden border-b border-secondary-100/50 dark:border-secondary-800/40 pb-3">
          <h3 className="font-extrabold text-secondary-900 dark:text-white text-sm">Filters</h3>
          <button onClick={() => setIsOpen(false)}>
            <X className="w-4.5 h-4.5 text-secondary-400" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Location */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-secondary-500 dark:text-secondary-455 uppercase tracking-wider">
              Location
            </label>
            <input
              type="text"
              value={filters.location || ''}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="e.g. Remote, NY"
              className="input-field py-2 text-xs"
            />
          </div>

          {/* Experience */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-secondary-500 dark:text-secondary-455 uppercase tracking-wider">
              Experience Level
            </label>
            <select
              value={filters.experience || ''}
              onChange={(e) => handleChange('experience', e.target.value)}
              className="select-field text-xs"
            >
              <option value="">All Levels</option>
              {experienceLevels.map(level => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>

          {/* Type */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-secondary-500 dark:text-secondary-455 uppercase tracking-wider">
              Employment Type
            </label>
            <select
              value={filters.employmentType || ''}
              onChange={(e) => handleChange('employmentType', e.target.value)}
              className="select-field text-xs"
            >
              <option value="">All Types</option>
              {employmentTypes.map(type => (
                <option key={type} value={type}>
                  {type.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>

          {/* Salary */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-secondary-500 dark:text-secondary-455 uppercase tracking-wider">
              Salary Range
            </label>
            <div className="flex space-x-2">
              <input
                type="number"
                value={filters.salaryMin || ''}
                onChange={(e) => handleChange('salaryMin', e.target.value)}
                placeholder="Min"
                className="input-field py-2 text-xs w-1/2"
              />
              <input
                type="number"
                value={filters.salaryMax || ''}
                onChange={(e) => handleChange('salaryMax', e.target.value)}
                placeholder="Max"
                className="input-field py-2 text-xs w-1/2"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2 border-t border-secondary-100/50 dark:border-secondary-800/40">
            <button
              onClick={clearFilters}
              className="flex-1 btn-outline py-2 text-xs font-bold"
            >
              Clear
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="flex-1 btn-primary py-2 text-xs font-bold lg:hidden"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobFilters;