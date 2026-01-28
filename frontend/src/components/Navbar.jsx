import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaBriefcase, FaSignOutAlt, FaHome } from 'react-icons/fa';

const Navbar = () => {
  const { user, logout, isEmployer } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 no-underline">
              <FaBriefcase style={{ fontSize: '1.5rem', color: '#2563eb' }} />
              <span className="text-xl font-bold text-gray-800">JobPortal</span>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/" className="nav-link">
              <FaHome />
              <span>Jobs</span>
            </Link>

            {user ? (
              <>
                <Link to="/dashboard" className="nav-link">
                  <FaUser />
                  <span>Dashboard</span>
                </Link>

                {isEmployer ? (
                  <Link to="/jobs/create" className="btn btn-primary">
                    Post Job
                  </Link>
                ) : (
                  <Link to="/applications" className="nav-link">
                    My Applications
                  </Link>
                )}

                <button 
                  onClick={handleLogout} 
                  className="nav-link"
                  style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <FaSignOutAlt />
                  <span>Logout</span>
                </button>

                <div className="flex items-center gap-2">
                  <div style={{
                    width: '2rem',
                    height: '2rem',
                    backgroundColor: '#dbeafe',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <span className="text-blue-600 font-medium">
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="text-sm text-gray-700">{user?.name}</span>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;