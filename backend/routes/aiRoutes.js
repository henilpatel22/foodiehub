const express = require('express');
const router = express.Router();
const {
  getRecommendations,
  getChatResponse,
  performSmartSearch,
  getTrendingItems,
  getComboRecommendations,
  getDemandPrediction,
  getBookingRecommendations,
  parseMagicBooking,
  getTableStatus,
} = require('../controllers/aiController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/recommendations', protect, getRecommendations);
router.post('/chat', getChatResponse);
router.get('/search', performSmartSearch);
router.get('/trending', getTrendingItems);
router.get('/combo/:id', getComboRecommendations);
router.get('/prediction', protect, admin, getDemandPrediction);
router.post('/booking-recommendations', getBookingRecommendations);
router.post('/magic-booking', parseMagicBooking);
router.get('/table-status', getTableStatus);

module.exports = router;
