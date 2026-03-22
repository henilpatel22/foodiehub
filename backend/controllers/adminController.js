const Order = require('../models/Order');
const User = require('../models/User');
const Reservation = require('../models/Reservation');

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    // 1. Total Revenue (sum of all delivered orders)
    const orders = await Order.find({ status: 'delivered' });
    const totalRevenue = orders.reduce((acc, order) => acc + order.totalPrice, 0);

    // 2. Active Orders (not yet delivered)
    const activeOrdersCount = await Order.countDocuments({ 
      status: { $in: ['placed', 'preparing', 'out_for_delivery'] } 
    });

    // 3. Total Customers
    const customersCount = await User.countDocuments({ role: 'customer' });

    // 4. Reservations Today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const reservationsTodayCount = await Reservation.countDocuments({
      date: {
        $gte: today,
        $lt: tomorrow,
      },
      status: { $ne: 'cancelled' }
    });

    res.json({
      totalRevenue,
      activeOrdersCount,
      customersCount,
      reservationsTodayCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get recent orders
// @route   GET /api/admin/recent-orders
// @access  Private/Admin
const getRecentOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('user', 'name email');
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get full reports analytics
// @route   GET /api/admin/reports
// @access  Private/Admin
const getReports = async (req, res) => {
  try {
    // Revenue last 7 days
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      const dayOrders = await Order.find({
        createdAt: { $gte: d, $lt: next },
        status: 'delivered',
      });
      const revenue = dayOrders.reduce((acc, o) => acc + o.totalPrice, 0);
      last7Days.push({
        date: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        revenue: Math.round(revenue * 100) / 100,
        orders: dayOrders.length,
      });
    }

    // Top 5 selling items
    const allOrders = await Order.find({});
    const itemSales = {};
    allOrders.forEach((order) => {
      order.orderItems.forEach((item) => {
        if (!itemSales[item.name]) {
          itemSales[item.name] = { name: item.name, qty: 0, revenue: 0 };
        }
        itemSales[item.name].qty += item.qty;
        itemSales[item.name].revenue += item.qty * item.price;
      });
    });
    const topItems = Object.values(itemSales)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    // Order status breakdown
    const orderStatusBreakdown = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Reservation status breakdown
    const reservationStatusBreakdown = await Reservation.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Total summary
    const totalOrdersCount = await Order.countDocuments();
    const allDeliveredOrders = await Order.find({ status: 'delivered' });
    const totalRevenue = allDeliveredOrders.reduce((acc, o) => acc + o.totalPrice, 0);
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const totalReservations = await Reservation.countDocuments();

    res.json({
      last7Days,
      topItems,
      orderStatusBreakdown,
      reservationStatusBreakdown,
      summary: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalOrders: totalOrdersCount,
        totalCustomers,
        totalReservations,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getRecentOrders,
  getReports,
};

