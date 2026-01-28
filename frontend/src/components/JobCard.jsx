import React from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaBriefcase, FaDollarSign, FaClock } from 'react-icons/fa';
import { format } from 'date-fns';

const JobCard = ({ job }) => {
  return (
    <div className="job-card fade-in">
      <div className="flex justify-between items-start">
        <div>
          <Link to={`/jobs/${job._id}`} className="job-title">
            {job.title}
          </Link>
          <p className="job-company">{job.company}</p>
          
          <div className="job-meta">
            <div className="job-meta-item">
              <FaMapMarkerAlt />
              <span>{job.location}</span>
            </div>
            
            <div className="job-meta-item">
              <FaBriefcase />
              <span>{job.jobType}</span>
            </div>
            
            {job.salary?.min && (
              <div className="job-meta-item">
                <FaDollarSign />
                <span>
                  ${job.salary.min} - ${job.salary.max}
                </span>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex flex-col items-end">
          <span className={`badge ${
            job.experienceLevel === 'Entry' ? 'badge-info' :
            job.experienceLevel === 'Mid' ? 'badge-warning' :
            job.experienceLevel === 'Senior' ? 'badge-success' :
            'badge-primary'
          }`}>
            {job.experienceLevel}
          </span>
          <span className="text-sm text-gray-500 mt-2">
            {format(new Date(job.createdAt), 'MMM d, yyyy')}
          </span>
        </div>
      </div>
      
      <p className="job-description">
        {job.description}
      </p>
      
      <div className="job-tags">
        {job.requirements?.slice(0, 3).map((req, index) => (
          <span key={index} className="job-tag">
            {req}
          </span>
        ))}
        {job.requirements?.length > 3 && (
          <span className="job-tag">
            +{job.requirements.length - 3} more
          </span>
        )}
      </div>
      
      <div className="job-footer">
        <div className="flex items-center text-gray-500 text-sm">
          <FaClock className="mr-2" />
          {job.applicationDeadline ? (
            <span>
              Apply by: {format(new Date(job.applicationDeadline), 'MMM d, yyyy')}
            </span>
          ) : (
            <span>No deadline</span>
          )}
        </div>
        
        <Link to={`/jobs/${job._id}`} className="btn btn-primary">
          View Details
        </Link>
      </div>
    </div>
  );
};

export default JobCard;