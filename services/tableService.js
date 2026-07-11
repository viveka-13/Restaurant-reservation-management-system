const Table = require('../models/Table');
const AppError = require('../utils/AppError');

/**
 * Handles business logic for fetching all tables.
 * Sorted by table number for consistent ordering.
 */
exports.getAllTables = async () => {
  return Table.find({}).sort({ tableNumber: 1 });
};

/**
 * Handles business logic for creating a new table.
 */
exports.createTable = async (tableData) => {
  const { tableNumber, capacity } = tableData;

  const tableExists = await Table.findOne({ tableNumber });
  if (tableExists) {
    throw new AppError(`Table number ${tableNumber} already exists`, 400);
  }

  return Table.create({ tableNumber, capacity });
};

/**
 * Handles business logic for updating an existing table.
 */
exports.updateTable = async (id, updateData) => {
  const { tableNumber } = updateData;

  // Check if they are trying to update to a table number that already exists on another table
  if (tableNumber) {
    const existingTable = await Table.findOne({ tableNumber });
    if (existingTable && existingTable._id.toString() !== id) {
      throw new AppError(`Table number ${tableNumber} is already in use`, 400);
    }
  }

  const table = await Table.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!table) {
    throw new AppError('Table not found', 404);
  }

  return table;
};

/**
 * Handles business logic for deleting a table.
 */
exports.deleteTable = async (id) => {
  const table = await Table.findByIdAndDelete(id);

  if (!table) {
    throw new AppError('Table not found', 404);
  }

  // Note: If you want to prevent deleting a table that has active reservations,
  // that logic would go here. For now, we allow the deletion.
  return table;
};
