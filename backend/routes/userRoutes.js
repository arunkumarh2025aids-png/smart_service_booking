const express = require('express');
const {
  getProfile,
  updateProfile,
  updateAvailability,
  getAllUsers,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/availability', authorize('provider', 'admin'), updateAvailability);
router.get('/', authorize('admin'), getAllUsers);

module.exports = router;

