const mongoose = require('mongoose');

const serviceRequestSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    externalUserId: {
      type: String,
      trim: true,
      default: '',
    },
    requestText: {
      type: String,
      required: [true, 'Request text is required'],
      trim: true,
      maxlength: [1500, 'Request text cannot exceed 1500 characters'],
    },
    preferredDate: {
      type: Date,
      default: null,
    },
    preferredTime: {
      type: String,
      trim: true,
      default: '',
    },
    aiClassification: {
      category: { type: String, trim: true, default: '' },
      service: { type: String, trim: true, default: '' },
      priority: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Emergency', ''],
        default: '',
      },
      urgency: {
        type: String,
        enum: ['Low', 'Normal', 'Medium', 'High', 'Urgent', 'Emergency', ''],
        default: '',
      },
      description: { type: String, trim: true, default: '' },
      source: {
        type: String,
        enum: ['openai', 'fallback', ''],
        default: '',
      },
    },
    recommendedServiceIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service',
      },
    ],
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
    status: {
      type: String,
      enum: ['open', 'booked', 'closed'],
      default: 'open',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);

