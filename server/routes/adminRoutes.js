
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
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
