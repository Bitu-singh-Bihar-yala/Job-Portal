const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// In-memory database
let users = [
  {
    _id: '1',
    name: 'John Employer',
    email: 'employer@example.com',
    password: 'employer123',
    role: 'employer',
    phone: '+1234567890'
  },
  {
    _id: '2',
    name: 'Alice JobSeeker',
    email: 'seeker@example.com',
    password: 'seeker123',
    role: 'job_seeker',
    phone: '+9876543210',
    skills: ['React', 'Node.js', 'MongoDB']
  }
];

let jobs = [
  {
    _id: '1',
    title: 'Frontend Developer',
    company: 'Tech Corp',
    description: 'We are looking for a skilled Frontend Developer to join our team.',
    requirements: ['React.js', 'JavaScript', 'HTML5', 'CSS3'],
    location: 'Remote',
    salary: { min: 60000, max: 90000, currency: 'USD' },
    jobType: 'Full-time',
    experienceLevel: 'Mid',
    category: 'Technology',
    postedBy: '1',
    isActive: true,
    createdAt: new Date(),
    applicants: []
  },
  {
    _id: '2',
    title: 'Backend Developer',
    company: 'Data Systems Inc',
    description: 'Join our backend team to build scalable server-side applications.',
    requirements: ['Node.js', 'MongoDB', 'REST APIs'],
    location: 'New York, NY',
    salary: { min: 80000, max: 120000, currency: 'USD' },
    jobType: 'Full-time',
    experienceLevel: 'Senior',
    category: 'Technology',
    postedBy: '1',
    isActive: true,
    createdAt: new Date(),
    applicants: []
  }
];

let applications = [];

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, 'your-secret-key', {
    expiresIn: '30d',
  });
};

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;

    // Check if user exists
    const userExists = users.find(user => user.email === email);
    if (userExists) {
      return res.status(400).json({ 
        success: false,
        message: 'User already exists' 
      });
    }

    // Create user
    const newUser = {
      _id: (users.length + 1).toString(),
      name,
      email,
      password,
      role: role || 'job_seeker',
      phone,
      createdAt: new Date()
    };

    users.push(newUser);

    const token = generateToken(newUser._id);

    res.status(201).json({
      success: true,
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      token,
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error'
    });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user
    const user = users.find(u => u.email === email);

    if (!user || user.password !== password) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password' 
      });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error'
    });
  }
});

// Jobs Routes
app.get('/api/jobs', (req, res) => {
  const { search, location, jobType, category, experienceLevel } = req.query;
  
  let filteredJobs = jobs.filter(job => job.isActive);

  if (search) {
    const searchLower = search.toLowerCase();
    filteredJobs = filteredJobs.filter(job => 
      job.title.toLowerCase().includes(searchLower) ||
      job.company.toLowerCase().includes(searchLower) ||
      job.description.toLowerCase().includes(searchLower)
    );
  }

  if (location) {
    filteredJobs = filteredJobs.filter(job => 
      job.location.toLowerCase().includes(location.toLowerCase())
    );
  }

  if (jobType) {
    filteredJobs = filteredJobs.filter(job => job.jobType === jobType);
  }

  if (category) {
    filteredJobs = filteredJobs.filter(job => 
      job.category.toLowerCase().includes(category.toLowerCase())
    );
  }

  if (experienceLevel) {
    filteredJobs = filteredJobs.filter(job => job.experienceLevel === experienceLevel);
  }

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;

  const paginatedJobs = filteredJobs.slice(startIndex, endIndex);

  res.json({
    success: true,
    jobs: paginatedJobs,
    totalPages: Math.ceil(filteredJobs.length / limit),
    currentPage: page,
    total: filteredJobs.length,
  });
});

app.get('/api/jobs/:id', (req, res) => {
  const job = jobs.find(j => j._id === req.params.id);
  
  if (!job) {
    return res.status(404).json({ 
      success: false,
      message: 'Job not found' 
    });
  }

  // Get postedBy user details
  const postedBy = users.find(u => u._id === job.postedBy);

  res.json({
    success: true,
    job: {
      ...job,
      postedBy: {
        _id: postedBy._id,
        name: postedBy.name,
        email: postedBy.email,
        phone: postedBy.phone
      }
    }
  });
});

// Middleware to verify token
const protect = (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ 
      success: false,
      message: 'Not authorized, no token' 
    });
  }

  try {
    const decoded = jwt.verify(token, 'your-secret-key');
    req.user = users.find(u => u._id === decoded.id);
    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false,
      message: 'Not authorized, token failed' 
    });
  }
};

// Protected routes
app.get('/api/auth/profile', protect, (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

app.put('/api/auth/profile', protect, (req, res) => {
  const userIndex = users.findIndex(u => u._id === req.user._id);
  
  if (userIndex === -1) {
    return res.status(404).json({ 
      success: false,
      message: 'User not found' 
    });
  }

  // Update user
  users[userIndex] = {
    ...users[userIndex],
    name: req.body.name || users[userIndex].name,
    email: req.body.email || users[userIndex].email,
    phone: req.body.phone || users[userIndex].phone,
    address: req.body.address || users[userIndex].address,
    skills: req.body.skills || users[userIndex].skills,
  };

  const token = generateToken(users[userIndex]._id);

  res.json({
    success: true,
    user: users[userIndex],
    token
  });
});

// Employer jobs
app.get('/api/jobs/employer/my-jobs', protect, (req, res) => {
  if (req.user.role !== 'employer' && req.user.role !== 'admin') {
    return res.status(403).json({ 
      success: false,
      message: 'Not authorized' 
    });
  }

  const employerJobs = jobs.filter(job => job.postedBy === req.user._id);

  res.json({
    success: true,
    jobs: employerJobs,
    count: employerJobs.length
  });
});

// Apply for job
app.post('/api/jobs/:id/apply', protect, (req, res) => {
  if (req.user.role !== 'job_seeker') {
    return res.status(403).json({ 
      success: false,
      message: 'Only job seekers can apply' 
    });
  }

  const job = jobs.find(j => j._id === req.params.id);
  
  if (!job || !job.isActive) {
    return res.status(404).json({ 
      success: false,
      message: 'Job not found or inactive' 
    });
  }

  // Check if already applied
  const existingApplication = applications.find(app => 
    app.job === req.params.id && app.applicant === req.user._id
  );

  if (existingApplication) {
    return res.status(400).json({ 
      success: false,
      message: 'Already applied for this job' 
    });
  }

  // Create application
  const newApplication = {
    _id: (applications.length + 1).toString(),
    job: req.params.id,
    applicant: req.user._id,
    coverLetter: req.body.coverLetter || '',
    status: 'Pending',
    appliedAt: new Date()
  };

  applications.push(newApplication);

  // Add applicant to job
  if (!job.applicants) job.applicants = [];
  job.applicants.push(req.user._id);

  res.status(201).json({
    success: true,
    application: newApplication
  });
});

// Get my applications
app.get('/api/applications/my-applications', protect, (req, res) => {
  if (req.user.role !== 'job_seeker') {
    return res.status(403).json({ 
      success: false,
      message: 'Not authorized' 
    });
  }

  const myApplications = applications
    .filter(app => app.applicant === req.user._id)
    .map(app => {
      const job = jobs.find(j => j._id === app.job);
      return {
        ...app,
        job
      };
    });

  res.json({
    success: true,
    applications: myApplications,
    count: myApplications.length
  });
});

// Get employer applications
app.get('/api/applications/employer/applications', protect, (req, res) => {
  if (req.user.role !== 'employer' && req.user.role !== 'admin') {
    return res.status(403).json({ 
      success: false,
      message: 'Not authorized' 
    });
  }

  // Get employer's jobs
  const employerJobs = jobs.filter(job => job.postedBy === req.user._id);
  const jobIds = employerJobs.map(job => job._id);

  const employerApplications = applications
    .filter(app => jobIds.includes(app.job))
    .map(app => {
      const job = jobs.find(j => j._id === app.job);
      const applicant = users.find(u => u._id === app.applicant);
      return {
        ...app,
        job: { title: job.title, company: job.company },
        applicant: { name: applicant.name, email: applicant.email }
      };
    });

  res.json({
    success: true,
    applications: employerApplications,
    count: employerApplications.length
  });
});

// Basic routes
app.get('/', (req, res) => {
  res.json({ 
    success: true,
    message: 'Job Portal API is running',
    version: '1.0.0'
  });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    success: true,
    status: 'OK',
    timestamp: new Date().toISOString()
  });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n🚀 Server running on port ${PORT}`);
  console.log(`📝 API: http://localhost:${PORT}`);
  console.log(`🌐 Health: http://localhost:${PORT}/api/health`);
  console.log(`\n📊 Available Endpoints:`);
  console.log(`   POST http://localhost:${PORT}/api/auth/register`);
  console.log(`   POST http://localhost:${PORT}/api/auth/login`);
  console.log(`   GET  http://localhost:${PORT}/api/jobs`);
  console.log(`\n👤 Test Users:`);
  console.log(`   Employer: employer@example.com / employer123`);
  console.log(`   Job Seeker: seeker@example.com / seeker123`);
  console.log(`\n💼 Sample Jobs: ${jobs.length} jobs available`);
});