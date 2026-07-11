const mongoose = require('mongoose');

/**
 * Allowed time slots for reservations.
 * Exported so controllers and front-end validation can reuse them.
 */
const TIME_SLOTS = [
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
  '6:00 PM',
  '7:00 PM',
  '8:00 PM',
  '9:00 PM',
];

/**
 * Reservation Schema
 *
 * Links a customer to a table for a specific date + time slot.
 *
 * Status lifecycle:
 *   ACTIVE  → the reservation is confirmed and blocks the table.
 *   CANCELLED → the reservation has been cancelled; slot is freed.
 *
 * The compound index on (table, reservationDate, timeSlot) combined
 * with application-level checks ensures no double-booking.
 */
const reservationSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer is required'],
    },
    table: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Table',
      required: [true, 'Table is required'],
    },
    reservationDate: {
      type: Date,
      required: [true, 'Reservation date is required'],
    },
    timeSlot: {
      type: String,
      required: [true, 'Time slot is required'],
      enum: {
        values: TIME_SLOTS,
        message: `Time slot must be one of: ${TIME_SLOTS.join(', ')}`,
      },
    },
    guests: {
      type: Number,
      required: [true, 'Number of guests is required'],
      min: [1, 'At least 1 guest is required'],
      max: [20, 'Maximum 20 guests allowed'],
    },
    status: {
      type: String,
      enum: {
        values: ['ACTIVE', 'CANCELLED'],
        message: 'Status must be ACTIVE or CANCELLED',
      },
      default: 'ACTIVE',
    },
  },
  {
    timestamps: true,
  }
);

// ── Index for fast availability lookups ───────────────────────
// The booking algorithm queries: table + date + timeSlot + status.
reservationSchema.index(
  { table: 1, reservationDate: 1, timeSlot: 1, status: 1 },
  { name: 'availability_lookup' }
);

// ── Index for "my reservations" queries ───────────────────────
reservationSchema.index(
  { customer: 1, createdAt: -1 },
  { name: 'customer_reservations' }
);

module.exports = mongoose.model('Reservation', reservationSchema);
module.exports.TIME_SLOTS = TIME_SLOTS;
