// scripts/createAdmin.js
// Run once to create an admin user for the owner dashboard.
//
// Usage (from backend folder):
//   node scripts/createAdmin.js

const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('../models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/intellihost';

async function createAdmin() {
  try {
    await mongoose.connect(MONGODB_URI);

    const email = 'admin@intellihost.in'; // <-- use this as admin login ID

    let admin = await User.findOne({ email });

    if (!admin) {
      admin = new User({
        name: 'Site Admin',
        email,
        phone: '9999999999',
        password: 'Admin@12345', // you can change this after first login
        gender: 'other',
        role: 'admin'
      });

      await admin.save();
      console.log('✅ Admin user created:');
    } else {
      console.log('ℹ️ Admin user already exists, updating role/password if needed.');
      admin.role = 'admin';
      admin.password = 'Admin@12345';
      await admin.save();
    }

    console.log({
      email: admin.email,
      password: 'Admin@12345',
      role: admin.role,
      id: admin._id.toString()
    });
  } catch (err) {
    console.error('Error creating admin user:', err);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
}

createAdmin();

