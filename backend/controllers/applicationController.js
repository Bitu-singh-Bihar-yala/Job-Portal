const Application = require('../models/Application');
const Job = require('../models/Job');

// @desc    Get applications for job seeker
// @route   GET /api/applications/my-applications
// @access  Private (Job Seeker)
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user.id })
      .populate({
        path: 'job',
        populate: {
          path: 'postedBy',
          select: 'name company',
        },
      })
      .sort('-appliedAt');

    res.json({
      success: true,
      count: applications.length,
      applications
    });
  } catch (error) {
    console.error('Get my applications error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: error.message 
    });
  }
};

// @desc    Get applications for employer's jobs
// @route   GET /api/applications/employer/applications
// @access  Private (Employer)
const getEmployerApplications = async (req, res) => {
  try {
    // Get all jobs posted by employer
    const jobs = await Job.find({ postedBy: req.user.id });
    const jobIds = jobs.map(job => job._id);

    const applications = await Application.find({ job: { $in: jobIds } })
      .populate('job', 'title company')
      .populate('applicant', 'name email skills experience education')
      .sort('-appliedAt');

    res.json({
      success: true,
      count: applications.length,
      applications
    });
  } catch (error) {
    console.error('Get employer applications error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: error.message 
    });
  }
};

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private (Employer)
const updateApplicationStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const application = await Application.findById(req.params.id)
      .populate('job');

    if (!application) {
      return res.status(404).json({ 
        success: false,
        message: 'Application not found' 
      });
    }

    // Check if user is the job poster
    if (application.job.postedBy.toString() !== req.user.id) {
      return res.status(401).json({ 
        success: false,
        message: 'Not authorized' 
      });
    }

    application.status = status || application.status;
    application.notes = notes || application.notes;

    await application.save();
    res.json({
      success: true,
      application
    });
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: error.message 
    });
  }
};

module.exports = {
  getMyApplications,
  getEmployerApplications,
  updateApplicationStatus,
};