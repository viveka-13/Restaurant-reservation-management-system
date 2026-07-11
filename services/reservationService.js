const Reservation = require('../models/Reservation');
const Table = require('../models/Table');
const AppError = require('../utils/AppError');

/**
 * CORE LOGIC: Book a reservation with smart table assignment.
 */
exports.bookReservation = async (customerId, reservationData) => {
  const { reservationDate, timeSlot, guests } = reservationData;

  // 1. Find all tables that can accommodate the party size
  // 2. Sort by capacity ASC to assign the smallest suitable table first
  const candidateTables = await Table.find({ capacity: { $gte: guests } }).sort({ capacity: 1 });

  if (candidateTables.length === 0) {
    throw new AppError('No tables available large enough for your party.', 400);
  }

  // 3. Find an available table
  let assignedTableId = null;

  for (const table of candidateTables) {
    // Check if an ACTIVE reservation exists for this table, date, and time slot
    const conflict = await Reservation.findOne({
      table: table._id,
      reservationDate,
      timeSlot,
      status: 'ACTIVE',
    });

    if (!conflict) {
      assignedTableId = table._id;
      break; // Found an available table, stop searching
    }
  }

  // 4. If all suitable tables are booked, return 409 Conflict
  if (!assignedTableId) {
    throw new AppError('No tables available for selected slot.', 409);
  }

  // 5. Create the reservation
  const reservation = await Reservation.create({
    customer: customerId,
    table: assignedTableId,
    reservationDate,
    timeSlot,
    guests,
    status: 'ACTIVE',
  });

  // Populate table details before returning
  return reservation.populate('table', 'tableNumber capacity');
};

/**
 * Get all reservations for a specific customer.
 */
exports.getCustomerReservations = async (customerId) => {
  return Reservation.find({ customer: customerId })
    .populate('table', 'tableNumber capacity')
    .sort({ reservationDate: 1, timeSlot: 1 });
};

/**
 * Cancel a reservation (Customer or Admin).
 * Sets status to 'CANCELLED', freeing up the table.
 */
exports.cancelReservation = async (reservationId, customerId = null, isAdmin = false) => {
  const reservation = await Reservation.findById(reservationId);

  if (!reservation) {
    throw new AppError('Reservation not found', 404);
  }

  // If not admin, ensure the reservation belongs to the customer trying to cancel it
  if (!isAdmin && reservation.customer.toString() !== customerId.toString()) {
    throw new AppError('Not authorized to cancel this reservation', 403);
  }

  if (reservation.status === 'CANCELLED') {
    throw new AppError('Reservation is already cancelled', 400);
  }

  reservation.status = 'CANCELLED';
  await reservation.save();

  return reservation;
};

/**
 * ADMIN: Get all reservations, optionally filtered by date.
 */
exports.getAllReservations = async (dateFilter) => {
  let query = {};
  
  if (dateFilter) {
    // Expecting YYYY-MM-DD
    query.reservationDate = new Date(dateFilter);
  }

  return Reservation.find(query)
    .populate('customer', 'name email')
    .populate('table', 'tableNumber capacity')
    .sort({ reservationDate: 1, timeSlot: 1 });
};

/**
 * ADMIN: Update a reservation.
 * If date, time, or guests change, we must run the table assignment logic again
 * to ensure no double-booking occurs.
 */
exports.updateReservationAdmin = async (reservationId, updateData) => {
  const reservation = await Reservation.findById(reservationId);
  if (!reservation) {
    throw new AppError('Reservation not found', 404);
  }

  const { reservationDate, timeSlot, guests, status } = updateData;

  // Check if we need to reassign the table
  const dateChanged = reservationDate && new Date(reservationDate).getTime() !== reservation.reservationDate.getTime();
  const timeChanged = timeSlot && timeSlot !== reservation.timeSlot;
  const guestsChanged = guests && guests !== reservation.guests;

  // If status is being updated to ACTIVE from CANCELLED, we also need to check availability
  const reactivating = status === 'ACTIVE' && reservation.status === 'CANCELLED';

  if (dateChanged || timeChanged || guestsChanged || reactivating) {
    const newDate = reservationDate || reservation.reservationDate;
    const newTime = timeSlot || reservation.timeSlot;
    const newGuests = guests || reservation.guests;

    // Temporarily "free" the current reservation so it doesn't block itself
    reservation.status = 'CANCELLED';
    await reservation.save();

    try {
      // Find a new table using the booking logic
      const candidateTables = await Table.find({ capacity: { $gte: newGuests } }).sort({ capacity: 1 });
      
      let assignedTableId = null;
      for (const table of candidateTables) {
        const conflict = await Reservation.findOne({
          table: table._id,
          reservationDate: newDate,
          timeSlot: newTime,
          status: 'ACTIVE',
        });
        if (!conflict) {
          assignedTableId = table._id;
          break;
        }
      }

      if (!assignedTableId) {
        throw new AppError('No tables available for updated slot. Update aborted.', 409);
      }

      // Update reservation with new details
      reservation.table = assignedTableId;
      reservation.reservationDate = newDate;
      reservation.timeSlot = newTime;
      reservation.guests = newGuests;
      reservation.status = status || 'ACTIVE';
      await reservation.save();

    } catch (error) {
      // If reassignment fails, revert the status back to what it was
      reservation.status = updateData.status || 'ACTIVE'; // Best effort restore
      await reservation.save();
      throw error;
    }
  } else {
    // Just updating status (e.g., cancelling)
    if (status) reservation.status = status;
    await reservation.save();
  }

  return reservation.populate(['table', 'customer']);
};
