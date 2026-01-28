import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { jobsAPI, applicationsAPI, authAPI } from '../api/api';
import {
  FaUser,
  FaBriefcase,
  FaFileAlt,
  FaChartBar,
  FaEdit,
  FaTrash,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
} from 'react-icons/fa';

const Dashboard = () => {
  const { user, isEmployer, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    skills: [],
    experience: [],
    education: [],
    resume: '',
  });
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalApplications: 0,
    acceptedApplications: 0,
    pendingApplications: 0,
  });

  useEffect(() => {
    if (user) {
      fetchDashboardData();
      fetchProfileData();
    }
  }, [user, activeTab]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      if (isEmployer) {
        const [jobsRes, appsRes] = await Promise.all([
          jobsAPI.getEmployerJobs(),
          applicationsAPI.getEmployerApplications(),
        ]);
        
        setJobs(jobsRes.jobs || []);
        setApplications(appsRes.applications || []);
        
        // Calculate stats for employer
        const totalApps = appsRes.applications?.length || 0;
        const acceptedApps = appsRes.applications?.filter(app => app.status === 'Accepted').length || 0;
        const pendingApps = appsRes.applications?.filter(app => app.status === 'Pending').length || 0;
        
        setStats({
          totalJobs: jobsRes.count || 0,
          totalApplications: totalApps,
          acceptedApplications: acceptedApps,
          pendingApplications: pendingApps,
          successRate: totalApps > 0 ? Math.round((acceptedApps / totalApps) * 100) : 0,
        });
      } else {
        const appsRes = await applicationsAPI.getMyApplications();
        setApplications(appsRes.applications || []);
        
        // Calculate stats for job seeker
        const totalApps = appsRes.applications?.length || 0;
        const acceptedApps = appsRes.applications?.filter(app => app.status === 'Accepted').length || 0;
        
        setStats({
          totalApplications: totalApps,
          acceptedApplications: acceptedApps,
          pendingApplications: appsRes.applications?.filter(app => app.status === 'Pending').length || 0,
          successRate: totalApps > 0 ? Math.round((acceptedApps / totalApps) * 100) : 0,
          profileViews: Math.floor(Math.random() * 100), // Mock data
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfileData = async () => {
    try {
      const response = await authAPI.getProfile();
      setProfileData(response.user || {});
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const result = await updateProfile(profileData);
      if (result.success) {
        alert('Profile updated successfully!');
      } else {
        alert(result.message);
      }
    } catch (error) {
      alert('Error updating profile');
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await jobsAPI.deleteJob(jobId);
        setJobs(jobs.filter(job => job._id !== jobId));
        alert('Job deleted successfully!');
        fetchDashboardData(); // Refresh stats
      } catch (error) {
        alert('Error deleting job');
      }
    }
  };

  const handleStatusUpdate = async (appId, newStatus) => {
    try {
      await applicationsAPI.updateApplicationStatus(appId, { status: newStatus });
      alert('Status updated successfully!');
      fetchDashboardData(); // Refresh data
    } catch (error) {
      alert('Error updating status');
    }
  };

  const StatsCard = ({ title, value, icon: Icon, color, suffix = '' }) => (
    <div className="stats-card fade-in">
      <div className="flex items-center justify-center mb-4">
        <div style={{
          padding: '0.75rem',
          borderRadius: '50%',
          backgroundColor: `${color}20`,
          color: color
        }}>
          <Icon style={{ fontSize: '1.5rem' }} />
        </div>
      </div>
      <div className="stats-card-value">
        {value}{suffix}
      </div>
      <div className="stats-card-label">{title}</div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center" style={{ height: '80vh' }}>
        <div className="spinner" style={{ width: '3rem', height: '3rem' }}></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: 'var(--background-color)' }}>
      <div className="container">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--text-color)' }}>
            Dashboard
          </h1>
          <p style={{ color: 'var(--secondary-color)', fontSize: '1.125rem' }}>
            Welcome back, {user?.name}! 👋
          </p>
        </div>

        {/* Tabs */}
        <div className="border-b mb-8" style={{ borderColor: 'var(--border-color)' }}>
          <nav className="flex gap-8">
            <button
              onClick={() => setActiveTab('overview')}
              style={{
                padding: '0.5rem 0',
                borderBottom: `2px solid ${activeTab === 'overview' ? 'var(--primary-color)' : 'transparent'}`,
                color: activeTab === 'overview' ? 'var(--primary-color)' : 'var(--secondary-color)',
                fontWeight: 500,
                fontSize: '0.875rem',
                background: 'none',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              style={{
                padding: '0.5rem 0',
                borderBottom: `2px solid ${activeTab === 'profile' ? 'var(--primary-color)' : 'transparent'}`,
                color: activeTab === 'profile' ? 'var(--primary-color)' : 'var(--secondary-color)',
                fontWeight: 500,
                fontSize: '0.875rem',
                background: 'none',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              Profile
            </button>
            {isEmployer ? (
              <>
                <button
                  onClick={() => setActiveTab('jobs')}
                  style={{
                    padding: '0.5rem 0',
                    borderBottom: `2px solid ${activeTab === 'jobs' ? 'var(--primary-color)' : 'transparent'}`,
                    color: activeTab === 'jobs' ? 'var(--primary-color)' : 'var(--secondary-color)',
                    fontWeight: 500,
                    fontSize: '0.875rem',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  My Jobs
                </button>
                <button
                  onClick={() => setActiveTab('applications')}
                  style={{
                    padding: '0.5rem 0',
                    borderBottom: `2px solid ${activeTab === 'applications' ? 'var(--primary-color)' : 'transparent'}`,
                    color: activeTab === 'applications' ? 'var(--primary-color)' : 'var(--secondary-color)',
                    fontWeight: 500,
                    fontSize: '0.875rem',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Applications
                </button>
              </>
            ) : (
              <button
                onClick={() => setActiveTab('my-applications')}
                style={{
                  padding: '0.5rem 0',
                  borderBottom: `2px solid ${activeTab === 'my-applications' ? 'var(--primary-color)' : 'transparent'}`,
                  color: activeTab === 'my-applications' ? 'var(--primary-color)' : 'var(--secondary-color)',
                  fontWeight: 500,
                  fontSize: '0.875rem',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                My Applications
              </button>
            )}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="mt-8">
          {activeTab === 'overview' && (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {isEmployer ? (
                  <>
                    <StatsCard
                      title="Total Jobs Posted"
                      value={stats.totalJobs}
                      icon={FaBriefcase}
                      color="#3b82f6"
                    />
                    <StatsCard
                      title="Total Applications"
                      value={stats.totalApplications}
                      icon={FaFileAlt}
                      color="#10b981"
                    />
                    <StatsCard
                      title="Accepted Applications"
                      value={stats.acceptedApplications}
                      icon={FaCheckCircle}
                      color="#10b981"
                    />
                    <StatsCard
                      title="Pending Applications"
                      value={stats.pendingApplications}
                      icon={FaClock}
                      color="#f59e0b"
                    />
                  </>
                ) : (
                  <>
                    <StatsCard
                      title="Total Applications"
                      value={stats.totalApplications}
                      icon={FaFileAlt}
                      color="#3b82f6"
                    />
                    <StatsCard
                      title="Accepted Applications"
                      value={stats.acceptedApplications}
                      icon={FaCheckCircle}
                      color="#10b981"
                    />
                    <StatsCard
                      title="Success Rate"
                      value={stats.successRate}
                      icon={FaChartBar}
                      color="#8b5cf6"
                      suffix="%"
                    />
                    <StatsCard
                      title="Profile Views"
                      value={stats.profileViews || 0}
                      icon={FaUser}
                      color="#f59e0b"
                    />
                  </>
                )}
              </div>

              {/* Recent Activity */}
              <div className="card">
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-color)' }}>
                  Recent Activity
                </h3>
                <div className="space-y-4">
                  {applications.slice(0, 5).map((app) => (
                    <div key={app._id} className="flex items-center justify-between py-3 border-b" style={{ borderColor: 'var(--border-color)' }}>
                      <div>
                        <p className="font-medium" style={{ color: 'var(--text-color)' }}>
                          {isEmployer ? app.applicant?.name : app.job?.title}
                        </p>
                        <p style={{ color: 'var(--secondary-color)', fontSize: '0.875rem' }}>
                          {isEmployer ? `Applied for ${app.job?.title}` : app.job?.company}
                          {app.appliedAt && ` • ${new Date(app.appliedAt).toLocaleDateString()}`}
                        </p>
                      </div>
                      <span className={`badge ${
                        app.status === 'Accepted' ? 'badge-success' :
                        app.status === 'Rejected' ? 'badge-danger' :
                        'badge-warning'
                      }`}>
                        {app.status}
                      </span>
                    </div>
                  ))}
                  {applications.length === 0 && (
                    <p style={{ color: 'var(--secondary-color)', textAlign: 'center', padding: '2rem' }}>
                      No recent activity
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="card">
              <h3 className="text-lg font-semibold mb-6" style={{ color: 'var(--text-color)' }}>
                Edit Profile
              </h3>
              <form onSubmit={handleProfileUpdate} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                      className="input"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                      className="input"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    value={profileData.phone || ''}
                    onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                    className="input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Address</label>
                  <input
                    type="text"
                    value={profileData.address || ''}
                    onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                    className="input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Skills (comma separated)</label>
                  <input
                    type="text"
                    value={profileData.skills?.join(', ') || ''}
                    onChange={(e) => setProfileData({
                      ...profileData,
                      skills: e.target.value.split(',').map(skill => skill.trim()).filter(skill => skill)
                    })}
                    className="input"
                    placeholder="React, Node.js, MongoDB, etc."
                  />
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={updating}
                    className="btn btn-primary"
                  >
                    {updating ? (
                      <>
                        <span className="spinner mr-2" style={{ width: '1rem', height: '1rem' }}></span>
                        Updating...
                      </>
                    ) : 'Update Profile'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'jobs' && isEmployer && (
            <div className="card">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold" style={{ color: 'var(--text-color)' }}>
                  My Jobs ({jobs.length})
                </h3>
                <a
                  href="/jobs/create"
                  className="btn btn-primary"
                >
                  Post New Job
                </a>
              </div>
              <div className="overflow-x-auto">
                {jobs.length > 0 ? (
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Applicants</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jobs.map((job) => (
                        <tr key={job._id}>
                          <td>
                            <div>
                              <div className="font-medium" style={{ color: 'var(--text-color)' }}>
                                {job.title}
                              </div>
                              <div style={{ color: 'var(--secondary-color)', fontSize: '0.875rem' }}>
                                {job.company}
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="badge badge-primary">
                              {job.applicants?.length || 0} applicants
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${job.isActive ? 'badge-success' : 'badge-danger'}`}>
                              {job.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td>
                            <div className="flex gap-2">
                              <a
                                href={`/jobs/${job._id}`}
                                className="text-blue-600 hover:text-blue-900"
                                style={{ textDecoration: 'none' }}
                              >
                                <FaEdit />
                              </a>
                              <button
                                onClick={() => handleDeleteJob(job._id)}
                                className="text-red-600 hover:text-red-900"
                                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p style={{ color: 'var(--secondary-color)', textAlign: 'center', padding: '2rem' }}>
                    No jobs posted yet. Post your first job!
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'applications' && isEmployer && (
            <div className="card">
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-color)' }}>
                Job Applications ({applications.length})
              </h3>
              <div className="space-y-4">
                {applications.length > 0 ? (
                  applications.map((app) => (
                    <div key={app._id} className="border rounded-lg p-4" style={{ borderColor: 'var(--border-color)' }}>
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium" style={{ color: 'var(--text-color)' }}>
                            {app.applicant?.name}
                          </h4>
                          <p style={{ color: 'var(--secondary-color)', fontSize: '0.875rem' }}>
                            Applied for: {app.job?.title}
                          </p>
                          {app.coverLetter && (
                            <p style={{ color: 'var(--secondary-color)', marginTop: '0.5rem', fontSize: '0.875rem' }}>
                              {app.coverLetter.substring(0, 150)}...
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-4">
                          <select
                            value={app.status}
                            onChange={(e) => handleStatusUpdate(app._id, e.target.value)}
                            style={{
                              border: '1px solid var(--border-color)',
                              borderRadius: '0.375rem',
                              padding: '0.25rem 0.5rem',
                              fontSize: '0.875rem',
                              backgroundColor: 'var(--card-bg)',
                              color: 'var(--text-color)'
                            }}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Reviewed">Reviewed</option>
                            <option value="Accepted">Accepted</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                          {app.applicant?.email && (
                            <a
                              href={`mailto:${app.applicant.email}`}
                              className="btn btn-outline"
                              style={{ fontSize: '0.875rem', padding: '0.25rem 0.5rem' }}
                            >
                              Contact
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ color: 'var(--secondary-color)', textAlign: 'center', padding: '2rem' }}>
                    No applications received yet
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'my-applications' && !isEmployer && (
            <div className="card">
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-color)' }}>
                My Applications ({applications.length})
              </h3>
              <div className="space-y-4">
                {applications.length > 0 ? (
                  applications.map((app) => (
                    <div key={app._id} className="border rounded-lg p-4" style={{ borderColor: 'var(--border-color)' }}>
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-medium" style={{ color: 'var(--text-color)' }}>
                            {app.job?.title}
                          </h4>
                          <p style={{ color: 'var(--secondary-color)', fontSize: '0.875rem' }}>
                            {app.job?.company}
                          </p>
                          <p style={{ color: 'var(--secondary-color)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                            Applied on: {new Date(app.appliedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className={`badge ${
                            app.status === 'Accepted' ? 'badge-success' :
                            app.status === 'Rejected' ? 'badge-danger' :
                            'badge-warning'
                          }`}>
                            {app.status}
                          </span>
                          <a
                            href={`/jobs/${app.job?._id}`}
                            className="btn btn-outline"
                            style={{ fontSize: '0.875rem', padding: '0.25rem 0.5rem' }}
                          >
                            View Job
                          </a>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ color: 'var(--secondary-color)', textAlign: 'center', padding: '2rem' }}>
                    You haven't applied to any jobs yet
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;