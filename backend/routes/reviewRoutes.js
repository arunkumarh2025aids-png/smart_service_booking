const express = require('express');
const { createReview, getServiceReviews } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { reviewValidator } = require('../validators/validators');

const router = express.Router();

router.get('/:serviceId', getServiceReviews);
router.post('/', protect, authorize('customer', 'admin'), reviewValidator, createReview);

module.exports = router;

