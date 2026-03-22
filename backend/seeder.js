const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const importData = async () => {
  try {
    await connectDB();

    // Delete existing admin so we can re-create with a correct password hash
    await User.deleteOne({ email: 'admin@foodiehub.com' });

    const plainPassword = process.argv[2] || 'adminpassword';

    // Let the User model's pre-save hook hash the password (do NOT hash manually)
    const adminUser = {
      name: 'Admin User',
      email: 'admin@foodiehub.com',
      password: plainPassword,
      phone: '1234567890',
      role: 'admin',
    };

    await User.create(adminUser);

    console.log('Admin User Imported!');
    console.log(`Email: admin@foodiehub.com`);
    console.log(`Password: ${plainPassword}`);

    process.exit();
  } catch (error) {
    console.error(`Error With Seeder: ${error}`);
    process.exit(1);
  }
};

importData();
