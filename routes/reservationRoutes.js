const express = require('express');
const {
  createReservation,
  getMyReservations,
  cancelMyReservation,
} = require('../controllers/reservationController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const router = express.Router();

// Apply auth middleware to all routes in this file
router.use(protect);

router.post('/', validate(['reservationDate', 'timeSlot', 'guests']), createReservation);
router.get('/my', getMyReservations);
router.delete('/:id', cancelMyReservation);

module.exports = router;
