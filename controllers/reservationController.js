const reservationService = require('../services/reservationService');

/**
 * @desc    Create a reservation for the logged-in customer
 * @route   POST /api/reservations
 * @access  Private (Customer)
 */
exports.createReservation = async (req, res, next) => {
  try {
    const reservation = await reservationService.bookReservation(req.user._id, req.body);
    res.status(201).json({
      success: true,
      data: reservation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get logged-in customer's reservations
 * @route   GET /api/reservations/my
 * @access  Private (Customer)
 */
exports.getMyReservations = async (req, res, next) => {
  try {
    const reservations = await reservationService.getCustomerReservations(req.user._id);
    res.status(200).json({
      success: true,
      count: reservations.length,
      data: reservations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel a reservation (Customer)
 * @route   DELETE /api/reservations/:id
 * @access  Private (Customer)
 */
exports.cancelMyReservation = async (req, res, next) => {
  try {
    await reservationService.cancelReservation(req.params.id, req.user._id, false);
    res.status(200).json({
      success: true,
      message: 'Reservation cancelled successfully',
    });
  } catch (error) {
    next(error);
  }
};
