import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobsAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import {
  FaMapMarkerAlt,
  FaBriefcase,
  FaDollarSign,
  FaClock,
  FaBuilding,
  FaUser,
} from 'react-icons/fa';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isJobSeeker } = useAuth();
  
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [applicationData, setApplicationData] = useState({
    coverLetter: '',
  });

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      const response = await jobsAPI.getJobById(id);
      setJob(response.data.job);
    } catch (error) {
      console.error('Error fetching job details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!isJobSeeker) {
      alert('Only job seekers can apply for jobs');
      return;
    }

    setApplying(true);
    try {
      await jobsAPI.applyForJob(id, applicationData);
      alert('Application submitted successfully!');
      setShowApplicationForm(false);
      fetchJobDetails(); // Refresh job details to update applicants
    } catch (error) {
      alert(error.response?.data?.message || 'Error applying for job');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center" style={{ height: '80vh' }}>
        <div className="spinner" style={{ width: '3rem', height: '3rem' }}></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-800">Job not found</h2>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <div className="card">
          {/* Job Header */}
          <div className="p-8 border-b border-gray-200">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
                <div className="flex items-center mt-2 gap-4">
                  <div className="flex items-center text-gray-600">
                    <FaBuilding className="mr-2" />
                    <span className="text-lg">{job.company}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <FaMapMarkerAlt className="mr-2" />
                    <span>{job.location}</span>
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                {job.salary?.min && (
                  <div className="text-2xl font-bold text-green-600">
                    ${job.salary.min} - ${job.salary.max}
                  </div>
                )}
                <div className="text-gray-500 mt-1">
                  {job.jobType} • {job.experienceLevel} Level
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mt-6">
              <span className="badge badge-primary">
                {job.category}
              </span>
              <span className="badge badge-success">
                {job.jobType}
              </span>
              <span className="badge badge-info">
                {job.experienceLevel}
              </span>
            </div>
          </div>

          {/* Job Details */}
          <div className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2">
                <div className="mb-8">
                  <h2 className="text-2xl font-semibold text-gray-800 mb-4">Job Description</h2>
                  <div style={{ whiteSpace: 'pre-line' }}>
                    <p className="text-gray-600">{job.description}</p>
                  </div>
                </div>

                {job.requirements && job.requirements.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-2xl font-semibold text-gray-800 mb-4">Requirements</h2>
                    <ul className="space-y-2" style={{ listStyleType: 'disc', paddingLeft: '1.5rem' }}>
                      {job.requirements.map((req, index) => (
                        <li key={index} className="text-gray-600">{req}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {job.responsibilities && job.responsibilities.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-2xl font-semibold text-gray-800 mb-4">Responsibilities</h2>
                    <ul className="space-y-2" style={{ listStyleType: 'disc', paddingLeft: '1.5rem' }}>
                      {job.responsibilities.map((resp, index) => (
                        <li key={index} className="text-gray-600">{resp}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-1">
                <div className="bg-gray-50 rounded-lg p-6 space-y-6">
                  {/* Job Info */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Job Overview</h3>
                    <div className="space-y-4">
                      <div className="flex items-center">
                        <FaBriefcase className="text-gray-400 mr-3" />
                        <div>
                          <div className="text-sm text-gray-500">Job Type</div>
                          <div className="font-medium">{job.jobType}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center">
                        <FaMapMarkerAlt className="text-gray-400 mr-3" />
                        <div>
                          <div className="text-sm text-gray-500">Location</div>
                          <div className="font-medium">{job.location}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center">
                        <FaClock className="text-gray-400 mr-3" />
                        <div>
                          <div className="text-sm text-gray-500">Posted</div>
                          <div className="font-medium">
                            {format(new Date(job.createdAt), 'MMM d, yyyy')}
                          </div>
                        </div>
                      </div>
                      
                      {job.applicationDeadline && (
                        <div className="flex items-center">
                          <FaClock className="text-gray-400 mr-3" />
                          <div>
                            <div className="text-sm text-gray-500">Application Deadline</div>
                            <div className="font-medium">
                              {format(new Date(job.applicationDeadline), 'MMM d, yyyy')}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Company Info */}
                  {job.postedBy && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Posted By</h3>
                      <div className="flex items-center">
                        <div style={{
                          width: '2.5rem',
                          height: '2.5rem',
                          backgroundColor: '#dbeafe',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginRight: '0.75rem'
                        }}>
                          <FaUser className="text-blue-600" />
                        </div>
                        <div>
                          <div className="font-medium">{job.postedBy.name}</div>
                          <div className="text-sm text-gray-500">{job.postedBy.email}</div>
                          {job.postedBy.phone && (
                            <div className="text-sm text-gray-500">{job.postedBy.phone}</div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Apply Section */}
                  {user && isJobSeeker && (
                    <div>
                      {!showApplicationForm ? (
                        <button
                          onClick={() => setShowApplicationForm(true)}
                          className="btn btn-primary w-full"
                        >
                          Apply Now
                        </button>
                      ) : (
                        <div className="space-y-4">
                          <div className="form-group">
                            <label className="form-label">Cover Letter</label>
                            <textarea
                              value={applicationData.coverLetter}
                              onChange={(e) => setApplicationData({
                                ...applicationData,
                                coverLetter: e.target.value,
                              })}
                              rows="4"
                              className="input"
                              placeholder="Explain why you're a good fit for this position..."
                            />
                          </div>
                          <div className="flex gap-3">
                            <button
                              onClick={handleApply}
                              disabled={applying || !applicationData.coverLetter.trim()}
                              className="btn btn-success flex-1"
                            >
                              {applying ? (
                                <>
                                  <span className="spinner mr-2" style={{ width: '1rem', height: '1rem' }}></span>
                                  Submitting...
                                </>
                              ) : 'Submit Application'}
                            </button>
                            <button
                              onClick={() => setShowApplicationForm(false)}
                              className="btn btn-outline"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {!user && (
                    <div className="text-center">
                      <button
                        onClick={() => navigate('/login')}
                        className="btn btn-primary w-full"
                      >
                        Login to Apply
                      </button>
                    </div>
                  )}

                  {user && !isJobSeeker && (
                    <div className="text-center text-gray-600">
                      Only job seekers can apply for jobs
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetails;