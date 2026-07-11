const express = require('express');
const {
  getAllReservations,
  updateReservation,
  cancelAnyReservation,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

const router = express.Router();

// Apply auth & admin middleware to all routes in this file
router.use(protect, admin);

router.route('/reservations')
  .get(getAllReservations);

router.route('/reservations/:id')
  .put(updateReservation)
  .delete(cancelAnyReservation);

module.exports = router;
