const MenuItem = require('../models/MenuItem');

// @desc    Get all menu items
// @route   GET /api/menu
// @access  Public
const getMenuItems = async (req, res) => {
  try {
    const pageSize = 10;
    const page = Number(req.query.pageNumber) || 1;

    const keyword = req.query.keyword
      ? {
          name: {
            $regex: req.query.keyword,
            $options: 'i',
          },
        }
      : {};

    const categoryFilter = req.query.category ? { category: req.query.category } : {};

    const count = await MenuItem.countDocuments({ ...keyword, ...categoryFilter });
    
    // If we want all items (e.g., pageSize = 0 or 'all'), we can bypass pagination
    const isFetchingAll = req.query.pageSize === '0' || req.query.pageSize === 'all';
    
    let menuItems;
    if (isFetchingAll) {
      menuItems = await MenuItem.find({ ...keyword, ...categoryFilter })
        .populate('category', 'name');
    } else {
      menuItems = await MenuItem.find({ ...keyword, ...categoryFilter })
        .populate('category', 'name')
        .limit(pageSize)
        .skip(pageSize * (page - 1));
    }

    res.json({ menuItems, page, pages: Math.ceil(count / pageSize), total: count });
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Fetch single menu item
// @route   GET /api/menu/:id
// @access  Public
const getMenuItemById = async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id).populate('category', 'name');

    if (menuItem) {
      res.json(menuItem);
    } else {
      res.status(404);
      throw new Error('Menu item not found');
    }
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Create a menu item
// @route   POST /api/menu
// @access  Private/Admin
const createMenuItem = async (req, res) => {
  try {
    const { name, description, price, category, images, isAvailable } = req.body;

    const menuItem = new MenuItem({
      name,
      description,
      price,
      category,
      images: images || ['no-photo.jpg'],
      isAvailable: isAvailable !== undefined ? isAvailable : true,
    });

    const createdMenuItem = await menuItem.save();
    res.status(201).json(createdMenuItem);
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Update a menu item
// @route   PUT /api/menu/:id
// @access  Private/Admin
const updateMenuItem = async (req, res) => {
  try {
    const { name, description, price, category, images, isAvailable } = req.body;

    const menuItem = await MenuItem.findById(req.params.id);

    if (menuItem) {
      menuItem.name = name || menuItem.name;
      menuItem.description = description || menuItem.description;
      menuItem.price = price || menuItem.price;
      menuItem.category = category || menuItem.category;
      menuItem.images = images || menuItem.images;
      menuItem.isAvailable = isAvailable !== undefined ? isAvailable : menuItem.isAvailable;

      const updatedMenuItem = await menuItem.save();
      res.json(updatedMenuItem);
    } else {
      res.status(404);
      throw new Error('Menu item not found');
    }
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Delete a menu item
// @route   DELETE /api/menu/:id
// @access  Private/Admin
const deleteMenuItem = async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id);

    if (menuItem) {
      await menuItem.deleteOne();
      res.json({ message: 'Menu item removed' });
    } else {
      res.status(404);
      throw new Error('Menu item not found');
    }
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

module.exports = {
  getMenuItems,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
};
