const express = require('express');
const router = express.Router();
const {
  createReservation,
  getReservationById,
  getMyReservations,
  getReservations,
  updateReservationStatus,
  deleteReservation,
  updateReservation,
} = require('../controllers/reservationController');
const { protect, admin, staff } = require('../middleware/authMiddleware');

router.route('/').post(protect, createReservation).get(protect, staff, getReservations);
router.route('/myreservations').get(protect, getMyReservations);
router
  .route('/:id')
  .get(protect, getReservationById)
  .put(protect, updateReservation)
  .delete(protect, deleteReservation);
router.route('/:id/status').put(protect, staff, updateReservationStatus);

module.exports = router;
