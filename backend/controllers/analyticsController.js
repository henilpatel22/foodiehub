const Order = require('../models/Order');
const User = require('../models/User');
const Reservation = require('../models/Reservation');
const Inventory = require('../models/Inventory');

// @desc    Get dashboard analytics
// @route   GET /api/analytics/dashboard
// @access  Private/Admin
const getDashboardAnalytics = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const totalReservations = await Reservation.countDocuments();
    
    const orders = await Order.find({});
    const totalRevenue = orders.reduce((acc, order) => acc + order.totalPrice, 0);

    // Sales by category (simplified)
    const salesByCategory = await Order.aggregate([
      { $unwind: '$orderItems' },
      {
        $group: {
          _id: '$orderItems.name',
          totalSales: { $sum: '$orderItems.qty' },
          revenue: { $sum: { $multiply: ['$orderItems.qty', '$orderItems.price'] } }
        }
      },
      { $sort: { revenue: -1 } },
      { $limit: 5 }
    ]);

    // Inventory status (low stock)
    const lowStockItems = await Inventory.find({
      $expr: { $lte: ['$quantity', '$minThreshold'] }
    });

    res.json({
      summary: {
        totalOrders,
        totalCustomers,
        totalReservations,
        totalRevenue,
      },
      salesByCategory,
      lowStockItems,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardAnalytics,
};
