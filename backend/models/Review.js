const mongoose = require('mongoose');
const Service = require('./Service');

const reviewSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer ID is required'],
      index: true,
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Service ID is required'],
      index: true,
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: [true, 'Booking ID is required'],
      unique: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

reviewSchema.statics.recalculateServiceRating = async function recalculateServiceRating(serviceId) {
  const stats = await this.aggregate([
    { $match: { serviceId: new mongoose.Types.ObjectId(serviceId) } },
    {
      $group: {
        _id: '$serviceId',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Service.findByIdAndUpdate(serviceId, {
      rating: Number(stats[0].avgRating.toFixed(1)),
      numReviews: stats[0].count,
    });
  } else {
    await Service.findByIdAndUpdate(serviceId, {
      rating: 0,
      numReviews: 0,
    });
  }
};

reviewSchema.post('save', async function onReviewSave() {
  await this.constructor.recalculateServiceRating(this.serviceId);
});

reviewSchema.post('findOneAndDelete', async function onReviewDelete(doc) {
  if (doc) {
    await doc.constructor.recalculateServiceRating(doc.serviceId);
  }
});

module.exports = mongoose.model('Review', reviewSchema);

