const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env
dotenv.config({ path: path.join(__dirname, '.env') });

const MenuItem = require('./models/MenuItem');
const Category = require('./models/Category');

async function testSearch(q) {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB');

    const lowerQ = q.toLowerCase();
    
    // 1. Extract potential price limit
    const priceMatch = lowerQ.match(/(?:under|below|less than|max|up to)\s*\$?(\d+)/) || lowerQ.match(/\$?(\d+)\s*(?:max|budget)/);
    const priceLimit = priceMatch ? parseFloat(priceMatch[1]) : null;
    console.log('Price Limit:', priceLimit);

    // 2. Clean query
    const noisewords = ['show', 'me', 'some', 'items', 'food', 'under', 'below', 'less', 'than', 'more', 'over', 'find', 'search', 'for', 'with', 'and', 'the', 'a', 'is', 'are', 'i', 'want', 'please', 'give', 'dishes', 'dish', 'menu', 'get'];
    const rawKeywords = q.split(/\s+/).filter(word => {
      const lower = word.toLowerCase();
      return word.length > 1 && 
             !noisewords.includes(lower) && 
             !word.match(/^\$?\d+$/); // Skip raw prices like $60 or 60
    });
    
    const keywords = [];
    rawKeywords.forEach(word => {
      keywords.push(word);
      const lower = word.toLowerCase();
      // Modern plural handling
      if (lower.endsWith('ies') && word.length > 3) {
        keywords.push(word.slice(0, -3) + 'y'); // fries -> fry
        keywords.push(word.slice(0, -1));       // brownies -> brownie
      } else if (lower.endsWith('s') && word.length > 3 && !lower.endsWith('ss')) {
        keywords.push(word.slice(0, -1));       // pizzas -> pizza
      }
    });
    console.log('Keywords:', keywords);

    const queryObj = { isAvailable: true };
    
    if (priceLimit) {
      queryObj.price = { $lte: priceLimit };
    }

    if (keywords.length > 0) {
      const regexPattern = keywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
      console.log('Regex Pattern:', regexPattern);
      queryObj.$or = [
        { name: { $regex: regexPattern, $options: 'i' } },
        { description: { $regex: regexPattern, $options: 'i' } },
        { tags: { $in: keywords.map(k => new RegExp(`^${k}$`, 'i')) } },
        { ingredients: { $in: keywords.map(k => new RegExp(k, 'i')) } },
        { dietaryInfo: { $in: keywords.map(k => new RegExp(k, 'i')) } }
      ];
    }

    console.log('Query Obj:', JSON.stringify(queryObj, null, 2));

    const items = await MenuItem.find(queryObj).populate('category', 'name');
    console.log('Found Items Count:', items.length);
    items.forEach(item => console.log(`- ${item.name} ($${item.price})`));

    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

const query = process.argv[2] || "Show me some brownies under $60";
testSearch(query);
