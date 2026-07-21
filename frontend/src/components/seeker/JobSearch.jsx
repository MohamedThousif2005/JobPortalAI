import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import JobCard from '../job/JobCard';
import JobFilters from '../job/JobFilters';
import Pagination from '../common/Pagination';
import { jobService } from '../../services/jobService';
import { Search, Loader, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';

const JobSearch = () => {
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
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900 dark:text-white">
            Find Your Dream Job
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400 mt-1">
            {pagination.totalItems} jobs available
          </p>
        </div>
        
        <form onSubmit={handleSearch} className="mt-4 lg:mt-0 flex items-center space-x-2">
          <div className="relative">
            <input
              type="text"
              value={filters.keyword}
              onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
              placeholder="Search jobs..."
              className="w-full lg:w-64 px-4 py-2 pl-10 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-800 dark:text-white"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary-400" />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-72 flex-shrink-0">
          <JobFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearFilters={handleClearFilters}
          />
        </div>

        <div className="flex-1">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader className="w-8 h-8 text-primary-600 animate-spin" />
              <span className="ml-3 text-secondary-600 dark:text-secondary-400">Loading jobs...</span>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700">
              <Briefcase className="w-16 h-16 mx-auto text-secondary-400 mb-4" />
              <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-2">
                No jobs found
              </h3>
              <p className="text-secondary-600 dark:text-secondary-400">
                Try adjusting your filters or search terms
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {jobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
              
              <Pagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={(page) => setPagination({ ...pagination, currentPage: page })}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobSearch;