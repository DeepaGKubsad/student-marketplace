
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');
const adminAuthMiddleware = require('../middleware/adminAuthMiddleware');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({
      email: email.toLowerCase().trim()
    });

    if (!admin) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    const token = jwt.sign(
      { adminId: admin._id, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      message: 'Admin login successful',
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email
      }
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error during admin login'
    });
  }
});


// ADMIN FORGOT PASSWORD
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: 'Please enter your email'
      });
    }

    const admin = await Admin.findOne({
      email: email.toLowerCase().trim()
    });

    if (!admin) {
      return res.status(200).json({
        message: 'If the email is registered, an OTP has been sent.'
      });
    }

    const otp = crypto.randomInt(100000, 1000000);

    admin.resetOtpHash = crypto
      .createHash('sha256')
      .update(String(otp))
      .digest('hex');

    admin.resetOtpExpiresAt = new Date(
      Date.now() + 5 * 60 * 1000
    );

    admin.resetOtpVerified = false;

    await admin.save();

    await sendEmail(
      admin.email,
      'CampusMart Admin Password Reset OTP',
      `Your admin password reset OTP is ${otp}. It is valid for 5 minutes.`
    );

    res.status(200).json({
      message: 'If the email is registered, an OTP has been sent.'
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error sending admin reset OTP'
    });
  }
});


// VERIFY ADMIN RESET OTP
router.post('/verify-reset-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp || !/^[0-9]{6}$/.test(String(otp))) {
      return res.status(400).json({
        message: 'Enter a valid 6-digit OTP'
      });
    }

    const admin = await Admin.findOne({
      email: email.toLowerCase().trim()
    });

    if (
      !admin ||
      !admin.resetOtpHash ||
      !admin.resetOtpExpiresAt ||
      admin.resetOtpExpiresAt < new Date()
    ) {
      return res.status(400).json({
        message: 'OTP is invalid or expired'
      });
    }

    const hashedOtp = crypto
      .createHash('sha256')
      .update(String(otp))
      .digest('hex');

    if (hashedOtp !== admin.resetOtpHash) {
      return res.status(400).json({
        message: 'Invalid OTP'
      });
    }

    admin.resetOtpVerified = true;
    await admin.save();

    res.status(200).json({
      message: 'OTP verified successfully'
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error verifying OTP'
    });
  }
});


// RESET ADMIN PASSWORD
router.post('/reset-password', async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword || newPassword.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long'
      });
    }

    const admin = await Admin.findOne({
      email: email.toLowerCase().trim()
    });

    if (
      !admin ||
      !admin.resetOtpVerified ||
      !admin.resetOtpExpiresAt ||
      admin.resetOtpExpiresAt < new Date()
    ) {
      return res.status(400).json({
        message: 'Please verify your OTP first'
      });
    }

    admin.password = await bcrypt.hash(newPassword, 10);

    admin.resetOtpHash = null;
    admin.resetOtpExpiresAt = null;
    admin.resetOtpVerified = false;

    await admin.save();

    res.status(200).json({
      message: 'Admin password reset successful'
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error resetting admin password'
    });
  }
});

router.get('/students', adminAuthMiddleware, async (req, res) => {
  try {
    const students = await require('../models/Student').find()
      .select('-password -otpHash -otpExpiresAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: 'Students fetched successfully',
      students
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error fetching students',
      error: error.message
    });
  }
});


router.get('/products', adminAuthMiddleware, async (req, res) => {
  try {
    const products = await require('../models/Product')
      .find()
      .populate('studentId', 'name usn email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: 'Products fetched successfully',
      products
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error fetching products',
      error: error.message
    });
  }
});


router.delete('/students/:id', adminAuthMiddleware, async (req, res) => {
  try {
    const Student = require('../models/Student');
    const Product = require('../models/Product');

    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({
        message: 'Student not found'
      });
    }

    await Product.deleteMany({
      studentId: student._id
    });

    res.status(200).json({
      message: 'Student and their product listings deleted successfully'
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error deleting student',
      error: error.message
    });
  }
});


router.delete('/products/:id', adminAuthMiddleware, async (req, res) => {
  try {
    const Product = require('../models/Product');

    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    res.status(200).json({
      message: 'Product deleted successfully'
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error deleting product',
      error: error.message
    });
  }
});

module.exports = router;
