const MenuItem = require('../models/MenuItem');
const User = require('../models/User');

// @desc    Log a menu item interaction (click/view)
// @route   POST /api/interactions/track
// @access  Public/Private
const trackInteraction = async (req, res) => {
  try {
    const { menuItemId, type } = req.body;

    if (!menuItemId) {
      return res.status(400).json({ message: 'Menu item ID is required' });
    }

    const menuItem = await MenuItem.findById(menuItemId);
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    // Update global item statistics
    if (type === 'view') {
      menuItem.viewCount += 1;
    } else if (type === 'click') {
      menuItem.viewCount += 1; // Click also counts as a view
    }
    await menuItem.save();

    // Log to user history if logged in
    if (req.user) {
      const user = await User.findById(req.user._id);
      
      // Add to click history
      user.clickHistory.push({
        menuItem: menuItemId,
        clickedAt: new Date()
      });

      // Keep history limited (last 50 interactions)
      if (user.clickHistory.length > 50) {
        user.clickHistory.shift();
      }

      // Slightly adjust taste profile based on interaction if applicable
      // This is a subtle background learning step
      if (menuItem.tasteProfile) {
        const { taste } = user.preferences;
        if (menuItem.tasteProfile.spicy > 3) taste.spicy = Math.min(5, taste.spicy + 0.1);
        if (menuItem.tasteProfile.sweet > 3) taste.sweet = Math.min(5, taste.sweet + 0.1);
      }

      await user.save();
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Interaction Tracking Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  trackInteraction,
};
