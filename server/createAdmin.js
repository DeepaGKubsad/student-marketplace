
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const existingAdmin = await Admin.findOne({
      email: 'admin@campusmart.com'
    });

    if (existingAdmin) {
      console.log('Admin account already exists.');
      return;
    }

    const hashedPassword = await bcrypt.hash(
      'CampusAdmin@123',
      10
    );

    await Admin.create({
      name: 'CampusMart Admin',
      email: 'admin@campusmart.com',
      password: hashedPassword
    });

    console.log('Admin account created successfully.');

  } catch (error) {
    console.log('Error:', error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
