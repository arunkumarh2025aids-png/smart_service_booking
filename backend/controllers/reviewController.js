const Review = require('../models/Review');
const Booking = require('../models/Booking');

/**
 * POST /api/reviews
 */
const createReview = async (req, res, next) => {
  try {
    const { bookingId, rating, comment } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    if (String(booking.customerId) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You can only review your own completed bookings.',
      });
    }

    if (booking.status !== 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Only completed bookings can be reviewed.',
      });
    }

    const existing = await Review.findOne({ bookingId });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You have already submitted a review for this booking.',
      });
    }

    const review = await Review.create({
      customerId: req.user._id,
      serviceId: booking.serviceId,
      bookingId: booking._id,
      rating,
      comment: comment || '',
    });

    const populated = await review.populate('customerId', 'name');

    res.status(201).json({
      success: true,
      message: 'Thank you for your feedback!',
      data: { review: populated },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reviews/:serviceId
 */
const getServiceReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ serviceId: req.params.serviceId })
      .populate('customerId', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { reviews },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getServiceReviews,
};

