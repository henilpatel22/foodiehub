const express = require('express');
const router = express.Router();
const { trackInteraction } = require('../controllers/userInteractionController');
const { protect, optionalProtect } = require('../middleware/authMiddleware');

router.post('/track', optionalProtect, trackInteraction);

module.exports = router;
