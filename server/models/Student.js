
const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    usn: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },

    emailVerified: {
      type: Boolean,
      default: false
    },

    otpHash: {
      type: String,
      default: null
    },

    otpExpiresAt: {
      type: Date,
      default: null
    },
    resetOtpHash: {
      type: String,
      default: null
    },

    resetOtpExpiresAt: {
      type: Date,
      default: null
    },

    resetOtpVerified: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);
