
const express = require('express');
const bcrypt = require('bcryptjs');
const Student = require('../models/Student');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();


// Student Registration with Email OTP
router.post('/register', async (req, res) => {
  try {
    const { name, usn, email, password } = req.body;
    if (!name || !usn || !email || !password) {
      return res.status(400).json({
        message: 'Please fill in all fields'
      });
    }


    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must contain at least 8 characters'
      });
    }

    const existingStudent = await Student.findOne({
      $or: [
        { email: email.toLowerCase().trim() },
        { usn: usn.toUpperCase().trim() }
      ]
    });

    if (existingStudent) {
      return res.status(409).json({
        message: 'Email or USN already registered'
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    const otpHash = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex');

    const newStudent = new Student({
      name,
      usn,
      email,
      
      password: await bcrypt.hash(password, 10),
      emailVerified: false,
      otpHash,
      otpExpiresAt: new Date(Date.now() + 5 * 60 * 1000)
    });

    await sendEmail(
      email,
      'CampusMart Email Verification',
      `Your CampusMart verification OTP is ${otp}. It is valid for 5 minutes.`
    );

    await newStudent.save();

    res.status(201).json({
      message: 'Registration successful. OTP sent to your email.'
    });

  } catch (error) {
    console.error('Registration error:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email or USN already registered'
      });
    }

    res.status(500).json({
      message: 'Error during registration or sending OTP'
    });
  }
});
   
// Student Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check required fields
    if (!email || !password) {
      return res.status(400).json({
        message: 'Please enter email and password'
      });
    }

    // Find student by email
    const student = await Student.findOne({
      email: email.toLowerCase().trim()
    });

    if (!student) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(
      password,
      student.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    // Check email verification
    if (!student.emailVerified) {
      return res.status(403).json({
        message: 'Please verify your email first'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { studentId: student._id },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      student: {
        id: student._id,
        name: student.name,
        usn: student.usn,
        email: student.email
      }
    });

  } catch (error) {
    console.error('Login error:', error);

    res.status(500).json({
      message: 'Server error during login'
    });
  }
});


// Verify Student Email OTP
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        message: 'Email and OTP are required'
      });
    }

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        message: 'Please enter a valid six-digit OTP'
      });
    }

    const student = await Student.findOne({
      email: email.toLowerCase().trim()
    });

    if (!student) {
      return res.status(404).json({
        message: 'Student not found'
      });
    }

    if (student.emailVerified) {
      return res.status(400).json({
        message: 'Email is already verified'
      });
    }

    const enteredOtpHash = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex');

    if (
      student.otpHash !== enteredOtpHash ||
      !student.otpExpiresAt ||
      student.otpExpiresAt < new Date()
    ) {
      return res.status(400).json({
        message: 'Invalid or expired OTP'
      });
    }

    student.emailVerified = true;
    student.otpHash = null;
    student.otpExpiresAt = null;

    await student.save();

    res.status(200).json({
      message: 'Email verified successfully. You can now log in.'
    });

  } catch (error) {
    console.error('OTP verification error:', error);

    res.status(500).json({
      message: 'Server error during OTP verification'
    });
  }
});

// Resend Email Verification OTP
router.post('/resend-otp', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: 'Please enter your email'
      });
    }

    const student = await Student.findOne({
      email: email.toLowerCase().trim()
    });

    if (!student) {
      return res.status(404).json({
        message: 'Student not found'
      });
    }

    if (student.emailVerified) {
      return res.status(400).json({
        message: 'Email is already verified'
      });
    }

    // Generate a new six-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Hash the OTP
    const otpHash = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex');

    // Update OTP and expiry time
    student.otpHash = otpHash;
    student.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await student.save();

    // Send the new OTP
    await sendEmail(
      student.email,
      'CampusMart Email Verification',
      `Your new CampusMart verification OTP is ${otp}. It is valid for 5 minutes.`
    );

    res.status(200).json({
      message: 'New OTP sent successfully to your email.'
    });

  } catch (error) {
    console.error('Resend OTP error:', error);

    res.status(500).json({
      message: 'Error while resending OTP'
    });
  }
});

router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const student = await Student.findById(req.studentId)
      .select('-password -otpHash -otpExpiresAt');

    if (!student) {
      return res.status(404).json({
        message: 'Student not found'
      });
    }

    res.status(200).json({
      message: 'Profile fetched successfully',
      student
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error fetching profile'
    });
  }
});

// FORGOT PASSWORD - SEND RESET OTP
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required.' });
    }

    const student = await Student.findOne({
      email: email.trim().toLowerCase()
    });

    // Use the same response even if the email is not registered.
    if (!student) {
      return res.json({
        message: 'If this email is registered, a password reset OTP has been sent.'
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    student.resetOtpHash = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex');

    student.resetOtpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
    student.resetOtpVerified = false;

    await student.save();

    await sendEmail(
      student.email,
      'CampusMart Password Reset OTP',
      `Your password reset OTP is ${otp}. It is valid for 5 minutes.`
    );

    res.json({
      message: 'If this email is registered, a password reset OTP has been sent.'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Unable to process your request.' });
  }
});


// VERIFY RESET OTP
router.post('/verify-reset-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp || !/^[0-9]{6}$/.test(String(otp))) {
      return res.status(400).json({ message: 'Enter a valid six-digit OTP.' });
    }

    const student = await Student.findOne({
      email: email.trim().toLowerCase()
    });

    if (
      !student ||
      !student.resetOtpHash ||
      !student.resetOtpExpiresAt ||
      student.resetOtpExpiresAt < new Date()
    ) {
      return res.status(400).json({ message: 'Invalid or expired OTP.' });
    }

    const enteredOtpHash = crypto
      .createHash('sha256')
      .update(String(otp))
      .digest('hex');

    if (enteredOtpHash !== student.resetOtpHash) {
      return res.status(400).json({ message: 'Invalid or expired OTP.' });
    }

    student.resetOtpVerified = true;
    await student.save();

    res.json({ message: 'OTP verified successfully.' });
  } catch (error) {
    console.error('Reset OTP verification error:', error);
    res.status(500).json({ message: 'Unable to verify OTP.' });
  }
});


// RESET PASSWORD
router.post('/reset-password', async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword || newPassword.length < 8) {
      return res.status(400).json({
        message: 'Enter a new password with at least 8 characters.'
      });
    }

    const student = await Student.findOne({
      email: email.trim().toLowerCase()
    });

    if (
      !student ||
      !student.resetOtpVerified ||
      !student.resetOtpExpiresAt ||
      student.resetOtpExpiresAt < new Date()
    ) {
      return res.status(400).json({
        message: 'Please verify a valid reset OTP first.'
      });
    }

    student.password = await bcrypt.hash(newPassword, 10);

    student.resetOtpHash = null;
    student.resetOtpExpiresAt = null;
    student.resetOtpVerified = false;

    await student.save();

    res.json({ message: 'Password reset successfully. You can now log in.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Unable to reset password.' });
  }
});

module.exports = router;
