const User = require('../models/User');

const seedAdmin = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@restaurant.com';
    
    // Check if admin already exists
    const adminExists = await User.findOne({ email: adminEmail });
    if (adminExists) {
      console.log('Admin user already exists. Skipping admin seed.');
      return;
    }

    await User.create({
      name: process.env.ADMIN_NAME || 'Restaurant Admin',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'admin123',
      role: 'admin',
    });

    console.log('Successfully seeded admin user.');
  } catch (error) {
    console.error('Error seeding admin user:', error);
    process.exit(1);
  }
};

module.exports = seedAdmin;
