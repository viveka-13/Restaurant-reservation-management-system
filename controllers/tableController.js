const tableService = require('../services/tableService');

/**
 * @desc    Get all tables
 * @route   GET /api/tables
 * @access  Public (or Private depending on needs, typically Admin)
 */
exports.getTables = async (req, res, next) => {
  try {
    const tables = await tableService.getAllTables();
    res.status(200).json({
      success: true,
      count: tables.length,
      data: tables,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new table
 * @route   POST /api/tables
 * @access  Private/Admin
 */
exports.createTable = async (req, res, next) => {
  try {
    const table = await tableService.createTable(req.body);
    res.status(201).json({
      success: true,
      data: table,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a table
 * @route   PUT /api/tables/:id
 * @access  Private/Admin
 */
exports.updateTable = async (req, res, next) => {
  try {
    const table = await tableService.updateTable(req.params.id, req.body);
    res.status(200).json({
      success: true,
      data: table,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a table
 * @route   DELETE /api/tables/:id
 * @access  Private/Admin
 */
exports.deleteTable = async (req, res, next) => {
  try {
    await tableService.deleteTable(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Table removed',
    });
  } catch (error) {
    next(error);
  }
};
