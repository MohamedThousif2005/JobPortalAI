import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import JobCard from './JobCard';
import JobFilters from './JobFilters';
import Pagination from '../common/Pagination';
import { jobService } from '../../services/jobService';
import { Search, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const JobList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    pageSize: 20
  });
  const [filters, setFilters] = useState({
    keyword: searchParams.get('q') || '',
    location: searchParams.get('location') || '',
    experience: searchParams.get('experience') || '',
    employmentType: searchParams.get('type') || '',
    salaryMin: '',
    salaryMax: ''
  });

  useEffect(() => {
    fetchJobs();
  }, [filters, pagination.currentPage]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.currentPage - 1,
        size: pagination.pageSize,
        ...filters
      };
      Object.keys(params).forEach(key => {
        if (!params[key]) delete params[key];
      });

      const response = await jobService.filterJobs(params);
      setJobs(response.content || []);
      setPagination({
        ...pagination,
        totalPages: response.totalPages || 1,
        totalItems: response.totalElements || 0
      });
    } catch (error) {
      toast.error('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPagination({ ...pagination, currentPage: 1 });
    
    const params = {};
    Object.keys(newFilters).forEach(key => {
      if (newFilters[key]) {
        params[key] = newFilters[key];
      }
    });
    setSearchParams(params);
  };

  const handleClearFilters = () => {
    setFilters({
      keyword: '',
      location: '',
      experience: '',
      employmentType: '',
      salaryMin: '',
      salaryMax: ''
    });
    setPagination({ ...pagination, currentPage: 1 });
    setSearchParams({});
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPagination({ ...pagination, currentPage: 1 });
    fetchJobs();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      
      {/* Header with Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-6 border-b border-secondary-200 dark:border-secondary-800 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-secondary-900 dark:text-white">
            Available Positions
          </h1>
          <p className="text-secondary-650 dark:text-secondary-400 mt-1 text-sm font-semibold">
            {pagination.totalItems} target roles identified
          </p>
        </div>
        
        <form onSubmit={handleSearch} className="flex items-center space-x-2.5 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-64">
            <input
              type="text"
              value={filters.keyword}
              onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
              placeholder="Search roles, skills..."
              className="input-field pl-10 py-2.5 text-xs"
            />
            <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-secondary-400" />
          </div>
          <button
            type="submit"
            className="btn-primary py-2.5 px-5 text-xs font-bold shrink-0"
          >
            Search
          </button>
        </form>
      </div>

      {/* Main Grid */}
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Filters bar */}
        <div className="lg:w-72 shrink-0">
          <JobFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearFilters={handleClearFilters}
          />
        </div>

        {/* Listings column */}
        <div className="flex-1">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-16 glass-morphism-card">
              <p className="text-sm font-bold text-secondary-500">No matching positions found.</p>
              <p className="text-xs text-secondary-400 mt-1">Try widening your search keywords or location filters.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
              {pagination.totalPages > 1 && (
                <div className="pt-6">
                  <Pagination
                    currentPage={pagination.currentPage}
                    totalPages={pagination.totalPages}
                    onPageChange={(page) => setPagination({ ...pagination, currentPage: page })}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobList;