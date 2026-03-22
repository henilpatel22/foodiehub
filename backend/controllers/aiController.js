const { GoogleGenerativeAI } = require('@google/generative-ai');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');
const AIInteraction = require('../models/AIInteraction');
const Reservation = require('../models/Reservation');
const Table = require('../models/Table');

// Initialize Gemini Helper
const getGenAI = () => {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === 'your_api_key_here') return null;
  return new GoogleGenerativeAI(key);
};

// @desc    Get AI-based food recommendations
// @route   POST /api/ai/recommendations
// @access  Private
const getRecommendations = async (req, res) => {
  try {
    const user = await req.user.populate('clickHistory.menuItem');
    const genAI = getGenAI();
    if (!genAI) throw new Error('AI Service not configured');
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    // Fetch user order history
    const orders = await Order.find({ user: user._id }).populate('orderItems.menuItem');
    const pastItems = orders.flatMap(order => order.orderItems.map(item => item.name));
    
    // Recent clicks (last 10 unique)
    const recentClicks = [...new Set(user.clickHistory.slice(-10).map(c => c.menuItem?.name))].filter(Boolean);

    // Fetch all available menu items with stats
    const menuItems = await MenuItem.find({ isAvailable: true }).populate('category', 'name');
    const menuSummary = menuItems.map(item => ({
      name: item.name,
      category: item.category.name,
      price: item.price,
      description: item.description,
      nutrition: item.nutrition,
      taste: item.tasteProfile,
      orderCount: item.orderCount,
      viewCount: item.viewCount
    }));

    const prompt = `
      User Profile:
      - Preferences: ${JSON.stringify(user.preferences)}
      - Allergies: ${user.allergies.join(', ')}
      - Recently Viewed: ${recentClicks.join(', ')}
      - Past Orders: ${pastItems.join(', ')}
      
      Current Menu Data: ${JSON.stringify(menuSummary)}
      
      TASK: Recommend the top 5 most relevant dishes for this specific user.
      CRITICAL: Rank them by relevance.
      Format the response as a JSON array of item names only.
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    const jsonMatch = responseText.match(/\[.*\]/s);
    if (!jsonMatch) throw new Error('Invalid AI response format');
    
    const recommendedNames = JSON.parse(jsonMatch[0]);
    const recommendations = await MenuItem.find({ name: { $in: recommendedNames } }).populate('category', 'name');

    // Add metadata for frontend
    const enrichedRecommendations = recommendations.map(item => ({
      ...item._doc,
      aiConfidence: 'high',
      recommendationType: recentClicks.includes(item.name) ? 'Recently Viewed' : 'Based on Taste'
    }));

    // Log interaction
    await AIInteraction.create({
      user: user._id,
      query: 'Get personalized food recommendations',
      response: responseText,
      type: 'recommendation',
      metadata: { recommendations: recommendedNames }
    });

    res.json(enrichedRecommendations);
  } catch (error) {
    console.error('AI Recommendation Error:', error);
    res.status(500).json({ message: 'Error generating recommendations' });
  }
};

// @desc    Smart menu search using NLP
// @route   GET /api/ai/search
// @access  Public
const performSmartSearch = async (req, res) => {
  try {
    let { q } = req.query;
    if (!q) return res.json([]);
    
    // Clean query: strip emojis and extra spaces
    q = q.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '').trim();
    if (!q) return res.json([]);

    console.log(`--- AI Smart Search Received ---`);
    console.log(`Query: "${q}"`);

    const menuItems = await MenuItem.find({ isAvailable: true }).populate('category', 'name');
    console.log(`[AI Search] Total available items in DB: ${menuItems.length}`);
    
    // --- Enhanced Fallback Search Helper ---
    const getFallbackResults = (query) => {
      const lowerQ = query.toLowerCase();
      console.log(`[AI Search] Fallback started for: "${lowerQ}"`);
      
      // 1. Extract potential price limit
      const priceMatch = lowerQ.match(/(?:under|below|less than|max|up to)\s*[₹\$]?(\d+)/) || lowerQ.match(/[₹\$]?(\d+)\s*(?:max|budget)/);
      const priceLimit = priceMatch ? parseFloat(priceMatch[1]) : null;
      if (priceLimit) console.log(`[AI Search] Fallback Price Limit: ${priceLimit}`);

      // 2. Extract keywords
      const noisewords = ['show', 'me', 'some', 'items', 'food', 'under', 'below', 'less', 'than', 'more', 'over', 'find', 'search', 'for', 'with', 'and', 'the', 'a', 'is', 'are', 'i', 'want', 'please', 'give', 'dishes', 'dish', 'menu', 'get'];
      const keywords = lowerQ.split(/\s+/).filter(word => {
        return word.length > 2 && !noisewords.includes(word) && !word.match(/^[₹\$]?\d+$/);
      });
      console.log(`[AI Search] Fallback Keywords: [${keywords.join(', ')}]`);

      const itemsWithinPrice = priceLimit ? menuItems.filter(item => item.price <= priceLimit) : menuItems;
      console.log(`[AI Search] Items within price: ${itemsWithinPrice.length}`);

      if (keywords.length === 0) return itemsWithinPrice;

      const filtered = itemsWithinPrice.filter(item => {
        const itemText = `${item.name} ${item.description} ${item.tags?.join(' ')} ${item.category?.name || ''}`.toLowerCase();
        const matchesKeyword = keywords.some(k => itemText.includes(k.toLowerCase()));
        
        // Special semantic fallback for "cheap"
        const isCheapSearch = lowerQ.includes('cheap') || lowerQ.includes('budget') || lowerQ.includes('affordable');
        const isActuallyCheap = item.price < 500; // Updated for Rupees
        
        if (!matchesKeyword && isCheapSearch && isActuallyCheap) return true;
        
        return matchesKeyword;
      });

      console.log(`[AI Search] Fallback final results: ${filtered.length}`);
      return filtered;
    };

    const genAI = getGenAI();
    if (!genAI) {
      console.log('[AI Search] Gemini offline - using fallback.');
      return res.json(getFallbackResults(q));
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const menuSummary = menuItems.map(item => ({
      id: item._id,
      name: item.name,
      description: item.description,
      price: item.price,
      tags: item.tags,
      category: item.category?.name
    }));

    const prompt = `
      Search Query: "${q}"
      Menu Items: ${JSON.stringify(menuSummary)}
      
      Find the most relevant menu items. Consider price limits ("under $20"), semantic meaning, and categories.
      Return ONLY a JSON array of item IDs.
      Example: ["65f...", "65g..."]
    `;

    try {
      const result = await model.generateContent(prompt);
      const responseText = result.response.text().trim();
      console.log(`[AI Search] Gemini output: ${responseText}`);
      
      const jsonMatch = responseText.match(/\[\s*"?[a-f0-9]{24}"?(?:\s*,\s*"?[a-f0-9]{24}"?)*\s*\]/i);
      
      if (!jsonMatch) {
         console.log('[AI Search] No JSON in Gemini response - using fallback.');
         return res.json(getFallbackResults(q));
      }
      
      const matchedIds = JSON.parse(jsonMatch[0].replace(/'/g, '"'));
      const results = await MenuItem.find({ _id: { $in: matchedIds } }).populate('category', 'name');
      
      if (results.length === 0) {
        console.log('[AI Search] AI found IDs but they did not match DB - using fallback.');
        return res.json(getFallbackResults(q));
      }

      res.json(results);
    } catch (aiErr) {
      console.error('[AI Search] AI logic failed:', aiErr);
      res.json(getFallbackResults(q));
    }
  } catch (error) {
    console.error('AI Search System Error:', error);
    res.status(500).json({ message: 'Error performing smart search' });
  }
};

// @desc    AI Chatbot for ordering and booking
// @route   POST /api/ai/chat
// @access  Public/Private
const getChatResponse = async (req, res) => {
  try {
    const { message, context } = req.body; 
    const genAI = getGenAI();
    if (!genAI) return res.json({ response: "I'm currently in offline mode. Please contact staff for assistance." });
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const menuItems = await MenuItem.find({ isAvailable: true }).select('name price description');
    
    const prompt = `
      You are an AI assistant for "FoodieHub", a modern restaurant. 
      Menu: ${JSON.stringify(menuItems)}
      User Message: "${message}"
      Context: ${JSON.stringify(context || {})}
      
      Help the user with ordering food or booking a table. Be polite and helpful. 
      If the user wants to order, guide them through the menu.
      If they want to book, ask for date, time, and guest count.
      
      NEW FEATURE: You can now suggest adding items to the cart. 
      If the user seems decisive about an item, include a specific JSON command in your response: [[ADD_TO_CART: {"id": "ITEM_ID", "name": "ITEM_NAME"}]]
      Only suggest cart additions when it makes sense.
      Keep responses concise.
    `;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    // Log interaction if user is logged in
    if (req.user) {
      await AIInteraction.create({
        user: req.user._id,
        query: message,
        response: response,
        type: 'chat'
      });
    }

    res.json({ response });
  } catch (error) {
    console.error('AI Chat Error:', error);
    res.status(500).json({ message: 'Error communicating with AI' });
  }
};

// @desc    Get trending menu items
// @route   GET /api/ai/trending
// @access  Public
const getTrendingItems = async (req, res) => {
  try {
    // Trending = high order count + recent activity
    const trending = await MenuItem.find({ isAvailable: true })
      .sort({ orderCount: -1, viewCount: -1 })
      .limit(6)
      .populate('category', 'name');
    
    res.json(trending);
  } catch (error) {
    console.error('Trending Items Error:', error);
    res.status(500).json({ message: 'Error fetching trending items' });
  }
};

// @desc    Get combo recommendations based on an item
// @route   GET /api/ai/combo/:id
// @access  Public
const getComboRecommendations = async (req, res) => {
  try {
    const { id } = req.params;
    const currentItem = await MenuItem.findById(id).populate('category', 'name');
    
    if (!currentItem) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // Logic: Same category or frequently ordered together (simulated with random top items for now)
    const comboItems = await MenuItem.find({ 
      _id: { $ne: id },
      isAvailable: true 
    })
    .sort({ orderCount: -1 })
    .limit(3)
    .populate('category', 'name');

    res.json(comboItems);
  } catch (error) {
    console.error('Combo Recommendation Error:', error);
    res.status(500).json({ message: 'Error fetching combo recommendations' });
  }
};

// @desc    AI demand prediction for restaurant inventory
// @route   GET /api/ai/prediction
// @access  Private/Admin
const getDemandPrediction = async (req, res) => {
  try {
    const genAI = getGenAI();
    if (!genAI) return res.status(503).json({ message: 'AI Service not configured' });
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    // Fetch historical order data (simplified last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const orders = await Order.find({ createdAt: { $gte: thirtyDaysAgo } });
    
    // Aggregate daily demand
    const dailyDemand = {};
    orders.forEach(order => {
      const date = order.createdAt.toISOString().split('T')[0];
      dailyDemand[date] = (dailyDemand[date] || 0) + 1;
    });

    const prompt = `
      Historical Daily Order Volume (last 30 days): ${JSON.stringify(dailyDemand)}
      Current Date: ${new Date().toISOString().split('T')[0]}
      
      Predict the order volume for the next 7 days based on the historical trends and day-of-week patterns.
      Return the prediction as a JSON object where keys are dates and values are predicted volumes.
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const predictions = JSON.parse(responseText.match(/\{.*\}/s)[0]);

    res.json(predictions);
  } catch (error) {
    console.error('AI Prediction Error:', error);
    res.status(500).json({ message: 'Error generating demand prediction' });
  }
};

// @desc    Get AI-powered table recommendations
// @route   POST /api/ai/booking-recommendations
// @access  Private
const getBookingRecommendations = async (req, res) => {
  try {
    const { guestCount, date, time, preference } = req.body;
    // 1. Fetch tables that fit the guest count
    const baseTables = await Table.find({ 
      capacity: { $gte: guestCount },
      isAvailable: true 
    });

    // 2. Filter out already reserved tables for this time slot
    const existingReservations = await Reservation.find({
      date: date,
      time: time,
      status: { $ne: 'cancelled' }
    }).select('table');

    const reservedTableIds = existingReservations.map(r => r.table?.toString());
    const availableTables = baseTables.filter(t => !reservedTableIds.includes(t._id.toString()));

    if (availableTables.length === 0) {
      return res.json([]);
    }

    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_api_key_here') {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      // 2. Prepare AI Prompt
      const prompt = `
        User Preferences: ${preference || 'None'}
        Available Tables: ${JSON.stringify(availableTables.map(t => ({
          id: t._id.toString(),
          number: t.tableNumber,
          capacity: t.capacity,
          zone: t.zone,
          attributes: t.attributes
        })))}
        Date: ${date}, Time: ${time}, Guests: ${guestCount}

        Identify the TOP 2 best tables for this user. 
        Consider their preferences (e.g., if they want "window", "quiet", "romantic").
        Provide a brief "aiReasoning" for each recommendation (keep it under 15 words).
        CRITICAL: Return ONLY a raw JSON array of objects with exactly these fields: "tableId" (use the "id" from the list above), "aiReasoning".
        Example: [{"tableId": "...", "aiReasoning": "..."}]
      `;

      const result = await model.generateContent(prompt);
      const responseText = result.response.text().trim();
      
      // Improved JSON extraction
      let recommendations = [];
      try {
        const jsonMatch = responseText.match(/\[.*\]/s);
        if (jsonMatch) {
          recommendations = JSON.parse(jsonMatch[0]);
        }
      } catch (parseError) {
        console.error('Failed to parse AI recommendations:', responseText);
      }

      const detailedRecs = recommendations.map(rec => {
        const targetId = rec.tableId || rec.id;
        const table = availableTables.find(t => t._id.toString() === targetId.toString());
        return table ? { ...table._doc, aiReasoning: rec.aiReasoning } : null;
      }).filter(r => r !== null);

      if (detailedRecs.length > 0) return res.json(detailedRecs);
    }

    // Fallback: Just return the first 2 available tables if AI fails
    const fallbackRecs = availableTables.slice(0, 2).map(t => ({
      ...t._doc,
      aiReasoning: 'Top picked by our smart inventory system.'
    }));
    res.json(fallbackRecs);
  } catch (error) {
    console.error('AI Booking Recommendation Error:', error);
    res.status(500).json({ message: 'Error generating recommendations' });
  }
};

// @desc    Parse natural language booking query
// @route   POST /api/ai/magic-booking
// @access  Private
const parseMagicBooking = async (req, res) => {
  const { command } = req.body;
  let extractedData = {
    guestCount: 2,
    date: new Date().toISOString().split('T')[0],
    time: '19:00',
    preference: ''
  };

  try {
    const genAI = getGenAI();
    if (genAI) {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `
        User Command: "${command}"
        Current Date: ${new Date().toISOString().split('T')[0]}
        Current Time: ${new Date().toLocaleTimeString()}

        Examine the user command and extract booking details.
        - "guestCount": number of people (default to 2 if not found)
        - "date": YYYY-MM-DD format (interpret "tomorrow", "next Friday", etc. relative to current date)
        - "time": HH:mm format (24h)
        - "preference": any specific requests or ambience notes

        CRITICAL: Return ONLY a raw JSON object with these fields.
        Example: {"guestCount": 2, "date": "2026-03-18", "time": "20:00", "preference": "romantic window"}
      `;

      const result = await model.generateContent(prompt);
      const responseText = result.response.text().trim();
      
      const jsonMatch = responseText.match(/\{.*\}/s);
      if (jsonMatch) {
        extractedData = { ...extractedData, ...JSON.parse(jsonMatch[0]) };
        return res.json(extractedData);
      }
    }
    
    // Fallback: Rule-based simple parser (if Gemini fails or is missing)
    console.log('Magic Booking: Using minimalist-ready fallback parser.');
    const lowerCommand = command.toLowerCase();
    const today = new Date();
    
    // 1. Extract Date
    if (lowerCommand.includes('tomorrow')) {
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      extractedData.date = tomorrow.toISOString().split('T')[0];
    } else if (lowerCommand.includes('tonight') || lowerCommand.includes('today')) {
      extractedData.date = today.toISOString().split('T')[0];
    } else if (lowerCommand.includes('next')) {
       const days = { 'sunday': 0, 'monday': 1, 'tuesday': 2, 'wednesday': 3, 'thursday': 4, 'friday': 5, 'saturday': 6 };
       for (const [day, dayNum] of Object.entries(days)) {
         if (lowerCommand.includes(day)) {
           const nextDay = new Date(today);
           nextDay.setDate(today.getDate() + (dayNum + 7 - today.getDay()) % 7 || 7);
           extractedData.date = nextDay.toISOString().split('T')[0];
           break;
         }
       }
    } else {
      const dateMatch = lowerCommand.match(/(\d{4}-\d{2}-\d{2})/);
      if (dateMatch) extractedData.date = dateMatch[1];
    }
    
    // 2. Extract Guest Count (Smart fallback for standalone numbers)
    const guestMatch = lowerCommand.match(/(\d+)\s*(person|people|guests|for)/);
    if (guestMatch) {
      extractedData.guestCount = parseInt(guestMatch[1]);
    } else {
      const words = { 'solo': 1, 'couple': 2, 'trio': 3, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6 };
      let foundWord = false;
      for (const [word, num] of Object.entries(words)) {
        if (lowerCommand.includes(word)) {
          extractedData.guestCount = num;
          foundWord = true;
          break;
        }
      }
      
      if (!foundWord) {
        // Look for any number that isn't clearly a time (e.g., a small number)
        const allNumbers = lowerCommand.match(/\b\d+\b/g);
        if (allNumbers && allNumbers.length > 0) {
          // If first number is <= 20 and we don't have a guest count, assume it's guests
          const firstNum = parseInt(allNumbers[0]);
          if (firstNum > 0 && firstNum <= 20) {
            extractedData.guestCount = firstNum;
          }
        }
      }
    }
    
    // 3. Extract Time (Enhanced for "8", "7:30", "8pm")
    const timeMatch = lowerCommand.match(/(\d{1,2})(:(\d{2}))?\s*(am|pm)?/i);
    if (timeMatch) {
      // If we used the first number for guests, and there's a second number, that might be time
      const allNumbers = lowerCommand.match(/\b\d+\b/g);
      let hours = parseInt(timeMatch[1]);
      let minutes = timeMatch[3] || '00';
      const ampm = (timeMatch[4] || '').toLowerCase();

      // If the matched "hours" was actually used for guest count, check if there's another number
      if (hours === extractedData.guestCount && allNumbers && allNumbers.length > 1) {
          const secondMatch = lowerCommand.slice(lowerCommand.indexOf(allNumbers[1])).match(/(\d{1,2})(:(\d{2}))?\s*(am|pm)?/i);
          if (secondMatch) {
              hours = parseInt(secondMatch[1]);
              minutes = secondMatch[3] || '00';
          }
      }
      
      if (ampm === 'pm' && hours < 12) hours += 12;
      else if (ampm === 'am' && hours === 12) hours = 0;
      else if (!ampm && hours >= 1 && hours <= 11) {
          // Default to PM for evening restaurant context if only 1-11 is provided
          hours += 12;
      }
      
      if (hours >= 0 && hours < 24) {
        extractedData.time = `${hours.toString().padStart(2, '0')}:${minutes}`;
      }
    }

    // 4. Extract Preference
    const preferences = ['window', 'quiet', 'vip', 'romantic', 'outdoor', 'garden', 'booth'];
    preferences.forEach(p => {
      if (lowerCommand.includes(p)) extractedData.preference = p;
    });

    res.json(extractedData);
  } catch (error) {
    console.error('AI Magic Booking Error:', error);
    res.json(extractedData);
  }
};

// @desc    Get table status for a specific date and time
// @route   GET /api/ai/table-status
// @access  Public
const getTableStatus = async (req, res) => {
  try {
    const { date, time } = req.query;
    if (!date || !time) {
      return res.status(400).json({ message: 'Date and time are required' });
    }

    const reservations = await Reservation.find({
      date: date,
      time: time,
      status: { $ne: 'cancelled' }
    }).select('table');

    const reservedTableIds = reservations.map(r => r.table?.toString()).filter(Boolean);
    res.json({ reservedTableIds });
  } catch (error) {
    console.error('Get Table Status Error:', error);
    res.status(500).json({ message: 'Error fetching table status' });
  }
};

module.exports = {
  getRecommendations,
  getChatResponse,
  performSmartSearch,
  getTrendingItems,
  getComboRecommendations,
  getDemandPrediction,
  getBookingRecommendations,
  parseMagicBooking,
  getTableStatus,
};
