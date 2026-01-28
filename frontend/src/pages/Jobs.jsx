import React, { useState, useEffect } from 'react';
import JobCard from '../components/JobCard';
import { jobsAPI } from '../api/api';
import { FaSearch } from 'react-icons/fa';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    jobType: '',
    category: '',
    experienceLevel: '',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  useEffect(() => {
    fetchJobs();
  }, [pagination.page]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await jobsAPI.getJobs({
        ...filters,
        page: pagination.page,
        limit: 10,
      });
      
      if (response.success) {
        setJobs(response.jobs || []);
        setPagination({
          page: response.currentPage || 1,
          totalPages: response.totalPages || 1,
          total: response.total || 0,
        });
      } else {
        setError(response.message || 'Failed to fetch jobs');
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
      setError(error.message || 'Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchJobs();
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      location: '',
      jobType: '',
      category: '',
      experienceLevel: '',
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: 'var(--background-color)' }}>
      <div className="container">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4" style={{ color: 'var(--text-color)' }}>
            Find Your Dream Job
          </h1>
          <p className="text-xl" style={{ color: 'var(--secondary-color)' }}>
            Discover thousands of job opportunities with all the information you need
          </p>
        </div>

        {/* Search and Filters */}
        <div className="card mb-8">
          <form onSubmit={handleSearch} className="space-y-6">
            <div className="flex items-center gap-4">
              <div style={{ flex: 1, position: 'relative' }}>
                <FaSearch style={{
                  position: 'absolute',
                  left: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--secondary-color)'
                }} />
                <input
                  type="text"
                  name="search"
                  placeholder="Search jobs, companies, or keywords..."
                  value={filters.search}
                  onChange={handleFilterChange}
                  className="input"
                  style={{ paddingLeft: '2.5rem' }}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                <FaSearch />
                Search
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="form-group">
                <label className="form-label">Location</label>
                <input
                  type="text"
                  name="location"
                  placeholder="City, State, or Remote"
                  value={filters.location}
                  onChange={handleFilterChange}
                  className="input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Job Type</label>
                <select
                  name="jobType"
                  value={filters.jobType}
                  onChange={handleFilterChange}
                  className="input"
                >
                  <option value="">All Types</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  name="category"
                  value={filters.category}
                  onChange={handleFilterChange}
                  className="input"
                >
                  <option value="">All Categories</option>
                  <option value="Technology">Technology</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Finance">Finance</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Education">Education</option>
                  <option value="Design">Design</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Experience Level</label>
                <select
                  name="experienceLevel"
                  value={filters.experienceLevel}
                  onChange={handleFilterChange}
                  className="input"
                >
                  <option value="">All Levels</option>
                  <option value="Entry">Entry Level</option>
                  <option value="Mid">Mid Level</option>
                  <option value="Senior">Senior Level</option>
                </select>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={clearFilters}
                className="btn btn-outline"
              >
                Clear all filters
              </button>
              <div style={{ color: 'var(--secondary-color)' }}>
                {pagination.total} jobs found
              </div>
            </div>
          </form>
        </div>

        {/* Error Message */}
        {error && (
          <div className="alert alert-error mb-4">
            {error}
          </div>
        )}

        {/* Jobs List */}
        <div className="mb-8">
          {loading ? (
            <div className="flex justify-center items-center" style={{ height: '20rem' }}>
              <div className="spinner" style={{ width: '3rem', height: '3rem' }}></div>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--text-color)' }}>
                No jobs found
              </h3>
              <p style={{ color: 'var(--secondary-color)' }}>
                Try adjusting your search filters or check back later
              </p>
            </div>
          ) : (
            <div>
              {jobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex justify-center gap-2">
            <button
              onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
              disabled={pagination.page === 1}
              className="btn btn-outline"
            >
              Previous
            </button>
            
            {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
              let pageNum;
              if (pagination.totalPages <= 5) {
                pageNum = i + 1;
              } else if (pagination.page <= 3) {
                pageNum = i + 1;
              } else if (pagination.page >= pagination.totalPages - 2) {
                pageNum = pagination.totalPages - 4 + i;
              } else {
                pageNum = pagination.page - 2 + i;
              }
              
              return (
                <button
                  key={pageNum}
                  onClick={() => setPagination(prev => ({ ...prev, page: pageNum }))}
                  className={`btn ${pageNum === pagination.page ? 'btn-primary' : 'btn-outline'}`}
                >
                  {pageNum}
                </button>
              );
            })}
            
            <button
              onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
              disabled={pagination.page === pagination.totalPages}
              className="btn btn-outline"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Jobs;