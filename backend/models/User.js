const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  role: {
    type: String,
    enum: ['job_seeker', 'employer', 'admin'],
    default: 'job_seeker',
  },
  phone: String,
  address: String,
  skills: [String],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Remove bcrypt for now to simplify
userSchema.pre('save', async function (next) {
  try {
    if (!this.isModified('password')) {
      return next();
    }
    // Simple password storage for testing
    this.password = this.password; // Just store as is for testing
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return enteredPassword === this.password; // Simple comparison for testing
};

module.exports = mongoose.model('User', userSchema);