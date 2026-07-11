const mongoose = require('mongoose');
const dotenv = require('dotenv');
const seedTables = require('./seedTables');
const seedAdmin = require('./seedAdmin');

// Load env vars
dotenv.config();

const runSeeder = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected.');

    await seedTables();
    await seedAdmin();

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

runSeeder();
