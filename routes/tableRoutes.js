const express = require('express');
const {
  getTables,
  createTable,
  updateTable,
  deleteTable,
} = require('../controllers/tableController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');
const validate = require('../middleware/validate');

const router = express.Router();

// Get tables requires admin access based on requirements 
// (Admin should be able to View all tables, Add, Update, Delete)
router.route('/')
  .get(protect, admin, getTables)
  .post(protect, admin, validate(['tableNumber', 'capacity']), createTable);

router.route('/:id')
  .put(protect, admin, updateTable)
  .delete(protect, admin, deleteTable);

module.exports = router;
