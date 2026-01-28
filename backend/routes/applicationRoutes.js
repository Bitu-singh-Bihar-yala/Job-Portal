const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getMyApplications,
  getEmployerApplications,
  updateApplicationStatus,
} = require('../controllers/applicationController');

// Job Seeker routes
router.get('/my-applications', protect, authorize('job_seeker'), getMyApplications);

// Employer routes
router.get('/employer/applications', protect, authorize('employer', 'admin'), getEmployerApplications);
router.put('/:id/status', protect, authorize('employer', 'admin'), updateApplicationStatus);

module.exports = router;