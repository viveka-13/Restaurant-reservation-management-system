const mongoose = require('mongoose');

/**
 * Table Schema
 *
 * Represents a physical table in the restaurant.
 * Each table has a unique number and a fixed seating capacity.
 *
 * The reservation algorithm uses `capacity` to find the
 * smallest suitable table for a given party size.
 */
const tableSchema = new mongoose.Schema(
  {
    tableNumber: {
      type: Number,
      required: [true, 'Table number is required'],
      unique: true,
      min: [1, 'Table number must be at least 1'],
    },
    capacity: {
      type: Number,
      required: [true, 'Seating capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      max: [20, 'Capacity cannot exceed 20'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Table', tableSchema);
