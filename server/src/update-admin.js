require('dotenv').config({
  path: require('path').join(__dirname, '../.env')
});

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const connectDB = require('./config/db');

const updateAdmin = async () => {
  try {
    const email = 'girrajbairagi11@gmail.com';
    const password = process.env.ADMIN_PASSWORD;

    if (!password || password.length < 6) {
      throw new Error('ADMIN_PASSWORD missing or too short.');
    }

    await connectDB();

    const existingUser = await User.findOne({ email });

    if (existingUser && existingUser.role !== 'admin') {
      throw new Error('This email already belongs to a non-admin account.');
    }

    const admin = await User.findOne({
      role: 'admin',
      email: { $in: [email] }
    });

    if (!admin) {
      throw new Error('Existing Admin account not found. No records changed.');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.updateOne(
      { _id: admin._id, role: 'admin' },
      {
        $set: {
          email,
          password: hashedPassword
        }
      }
    );

    console.log('Admin account updated successfully.');
    console.log('Admin email:', email);
  } catch (error) {
    console.error('Admin update failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

updateAdmin();

