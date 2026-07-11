const Table = require('../models/Table');

const tablesToSeed = [
  { tableNumber: 1, capacity: 2 },
  { tableNumber: 2, capacity: 2 },
  { tableNumber: 3, capacity: 4 },
  { tableNumber: 4, capacity: 4 },
  { tableNumber: 5, capacity: 6 },
];

const seedTables = async () => {
  try {
    await Table.deleteMany({});
    console.log('Cleared existing tables.');

    await Table.insertMany(tablesToSeed);
    console.log('Successfully seeded 5 tables.');
  } catch (error) {
    console.error('Error seeding tables:', error);
    process.exit(1);
  }
};

module.exports = seedTables;
