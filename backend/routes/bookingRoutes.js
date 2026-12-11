const express = require('express');
const {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingById,
  updateBooking,
  updateBookingStatus,
  cancelBooking,
  deleteBooking,
} = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');
const {
  bookingCreateValidator,
  bookingUpdateValidator,
} = require('../validators/validators');

const router = express.Router();

router.use(protect);

router.post('/', bookingCreateValidator, createBooking);
router.get('/my', getMyBookings);
router.get('/', getAllBookings);
router.get('/:id', getBookingById);
router.put('/:id', bookingUpdateValidator, updateBooking);
router.put('/:id/status', updateBookingStatus);
router.put('/:id/cancel', cancelBooking);
router.delete('/:id', deleteBooking);

module.exports = router;

