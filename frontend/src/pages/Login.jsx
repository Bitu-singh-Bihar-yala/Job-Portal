import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  
  const { login, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    clearError();
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate, clearError]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    clearError();

    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      navigate('/dashboard');
    }
    
    setLoading(false);
  };

  // Test credentials pre-filled
  const useTestCredentials = (type) => {
    if (type === 'employer') {
      setFormData({
        email: 'employer@example.com',
        password: 'employer123'
      });
    } else {
      setFormData({
        email: 'seeker@example.com',
        password: 'seeker123'
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12">
      <div className="container" style={{ maxWidth: '28rem' }}>
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold" style={{ color: 'var(--text-color)' }}>
            Sign in to your account
          </h2>
          <p className="mt-2" style={{ color: 'var(--secondary-color)' }}>
            Or{' '}
            <Link to="/register" className="text-blue-600 hover:text-blue-700 font-medium no-underline">
              create a new account
            </Link>
          </p>
        </div>

        <div className="card">
          {/* Test Credentials Buttons */}
          <div className="mb-6">
            <p className="text-sm mb-2" style={{ color: 'var(--secondary-color)' }}>
              Try with test credentials:
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => useTestCredentials('employer')}
                className="btn btn-outline flex-1"
                style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
              >
                Employer
              </button>
              <button
                type="button"
                onClick={() => useTestCredentials('seeker')}
                className="btn btn-outline flex-1"
                style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
              >
                Job Seeker
              </button>
            </div>
          </div>

          {error && (
            <div className="alert alert-error mb-4">
              {error}
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="input"
                placeholder="Enter your email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="input"
                placeholder="Enter your password"
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full"
                style={{ padding: '0.625rem' }}
              >
                {loading ? (
                  <>
                    <span className="spinner mr-2" style={{ width: '1rem', height: '1rem' }}></span>
                    Signing in...
                  </>
                ) : 'Sign in'}
              </button>
            </div>
          </form>
        </div>

        {/* Quick Info */}
        <div className="mt-6 text-center">
          <div className="text-sm" style={{ color: 'var(--secondary-color)' }}>
            <p className="mb-2">Test Users:</p>
            <div className="space-y-1">
              <p>👨‍💼 Employer: employer@example.com / employer123</p>
              <p>👩‍💻 Job Seeker: seeker@example.com / seeker123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;