const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Table = require('./models/Table');

dotenv.config();

const tables = [
  { tableNumber: 1, capacity: 2, zone: 'Main Hall', attributes: ['quiet', 'romantic'], coordinates: { x: 15, y: 25 } },
  { tableNumber: 2, capacity: 4, zone: 'Main Hall', attributes: ['booth', 'family'], coordinates: { x: 40, y: 25 } },
  { tableNumber: 5, capacity: 4, zone: 'Main Hall', attributes: ['near-bar', 'lively'], coordinates: { x: 65, y: 25 } },
  { tableNumber: 6, capacity: 2, zone: 'Main Hall', attributes: ['window', 'romantic'], coordinates: { x: 15, y: 55 } },
  { tableNumber: 3, capacity: 2, zone: 'Main Hall', attributes: ['window', 'view'], coordinates: { x: 40, y: 55 } },
  { tableNumber: 4, capacity: 6, zone: 'Main Hall', attributes: ['private', 'quiet', 'luxury'], coordinates: { x: 65, y: 55 } },
];

const seedTables = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Table.deleteMany(); // Clear existing tables
    await Table.insertMany(tables);
    console.log('Tables Seeded Successfully');
    process.exit();
  } catch (error) {
    console.error('Error seeding tables:', error);
    process.exit(1);
  }
};

seedTables();
