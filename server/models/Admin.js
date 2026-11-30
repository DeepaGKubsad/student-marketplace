
const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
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

module.exports = mongoose.model('Admin', adminSchema);
