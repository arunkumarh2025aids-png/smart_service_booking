const express = require('express');
const {
  getDashboardStats,
  getAnalytics,
  getAdminBookings,
  getAdminUsers,
  updateUserByAdmin,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/analytics', getAnalytics);
router.get('/bookings', getAdminBookings);
router.get('/users', getAdminUsers);
router.put('/users/:id', updateUserByAdmin);

module.exports = router;

