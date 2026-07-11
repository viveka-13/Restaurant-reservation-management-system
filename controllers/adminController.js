const reservationService = require('../services/reservationService');

/**
 * @desc    Get all reservations (Admin)
 * @route   GET /api/admin/reservations
 * @access  Private/Admin
 */
exports.getAllReservations = async (req, res, next) => {
  try {
    const { date } = req.query; // e.g. ?date=2024-05-20
    const reservations = await reservationService.getAllReservations(date);
    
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
 * @desc    Update a reservation (Admin)
 * @route   PUT /api/admin/reservations/:id
 * @access  Private/Admin
 */
exports.updateReservation = async (req, res, next) => {
  try {
    const reservation = await reservationService.updateReservationAdmin(req.params.id, req.body);
    res.status(200).json({
      success: true,
      data: reservation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel any reservation (Admin)
 * @route   DELETE /api/admin/reservations/:id
 * @access  Private/Admin
 */
exports.cancelAnyReservation = async (req, res, next) => {
  try {
    // Passing true for isAdmin flag
    await reservationService.cancelReservation(req.params.id, req.user._id, true);
    res.status(200).json({
      success: true,
      message: 'Reservation cancelled successfully by Admin',
    });
  } catch (error) {
    next(error);
  }
};
