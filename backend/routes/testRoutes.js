const express = require('express');
const router = express.Router();

// Test route
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Backend is working!',
    timestamp: new Date().toISOString()
  });
});

// Test POST route
router.post('/test', (req, res) => {
  res.json({
    success: true,
    message: 'POST request received',
    data: req.body,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;