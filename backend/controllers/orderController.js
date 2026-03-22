const Order = require('../models/Order');
const sendEmail = require('../utils/sendEmail');
const MenuItem = require('../models/MenuItem');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
    } = req.body;

    if (orderItems && orderItems.length === 0) {
      res.status(400);
      throw new Error('No order items');
    } else {
      const order = new Order({
        orderItems,
        user: req.user._id,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
      });

      const createdOrder = await order.save();

      // Increment orderCount for each menu item
      for (const item of orderItems) {
        await MenuItem.findByIdAndUpdate(item.menuItem, { $inc: { orderCount: 1 } });
      }

      // Send email notification asynchronously
      try {
        const message = `
          Hello ${req.user.name},
          
          Thank you for your order from FoodieHub!
          
          Order total: $${totalPrice.toFixed(2)}
          Payment Method: ${paymentMethod === 'online' ? 'Online/Card' : 'Cash on Delivery'}
          
          Your food is being prepared and will be delivered to:
          ${shippingAddress.street}, ${shippingAddress.city}, ${shippingAddress.zipCode}
          
          Enjoy your meal!
        `;

        await sendEmail({
          email: req.user.email,
          subject: 'Order Confirmation - FoodieHub',
          message: message,
        });
      } catch (emailError) {
        console.error('Email could not be sent:', emailError);
      }

      res.status(201).json(createdOrder);
    }
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      'user',
      'name email'
    );

    if (order) {
      // Check if user is admin/staff or order belongs to user
      if (
        req.user.role === 'admin' ||
        req.user.role === 'staff' ||
        order.user._id.toString() === req.user._id.toString()
      ) {
        res.json(order);
      } else {
        res.status(401);
        throw new Error('Not authorized to view this order');
      }
    } else {
      res.status(404);
      throw new Error('Order not found');
    }
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Update order to paid
// @route   PUT /api/orders/:id/pay
// @access  Private
const updateOrderToPaid = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      order.isPaid = true;
      order.paidAt = Date.now();
      order.paymentResult = {
        id: req.body.id,
        status: req.body.status,
        update_time: req.body.update_time,
        email_address: req.body.email_address, // Depending on payment provider
      };

      const updatedOrder = await order.save();

      res.json(updatedOrder);
    } else {
      res.status(404);
      throw new Error('Order not found');
    }
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Update order status (preparing, out_for_delivery, delivered)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin/Staff
const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      order.status = req.body.status;

      if (req.body.status === 'delivered') {
        order.deliveredAt = Date.now();
      }

      const updatedOrder = await order.save();

      res.json(updatedOrder);
    } else {
      res.status(404);
      throw new Error('Order not found');
    }
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin/Staff
const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).populate('user', 'id name').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

module.exports = {
  addOrderItems,
  getOrderById,
  updateOrderToPaid,
  updateOrderStatus,
  getMyOrders,
  getOrders,
};
