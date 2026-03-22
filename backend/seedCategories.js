const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('./models/Category');

dotenv.config();

const categories = [
  { name: 'Starters', description: 'Appetizers and starters to kick off your meal' },
  { name: 'Main Course', description: 'Hearty main dishes for a satisfying meal' },
  { name: 'Pizza', description: 'Wood-fired and artisan pizzas' },
  { name: 'Burgers', description: 'Juicy handcrafted burgers' },
  { name: 'Pasta', description: 'Fresh pasta and creamy sauces' },
  { name: 'Salads', description: 'Fresh and healthy salad options' },
  { name: 'Soups', description: 'Warm and comforting soups' },
  { name: 'Seafood', description: 'Fresh catch and seafood specials' },
  { name: 'Grills & BBQ', description: 'Flame-grilled meats and skewers' },
  { name: 'Desserts', description: 'Sweet treats to end your meal' },
  { name: 'Beverages', description: 'Drinks, juices, and mocktails' },
  { name: 'Kids Menu', description: 'Fun and tasty options for little ones' },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    let added = 0;
    for (const cat of categories) {
      const exists = await Category.findOne({ name: cat.name });
      if (!exists) {
        await Category.create(cat);
        console.log(`✅ Added: ${cat.name}`);
        added++;
      } else {
        console.log(`⏭  Skipped (exists): ${cat.name}`);
      }
    }

    console.log(`\nDone! ${added} categories added.`);
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
};

seed();
