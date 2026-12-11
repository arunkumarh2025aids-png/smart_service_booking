const mongoose = require('mongoose');

const BOOKING_STATUSES = [
  'Pending',
  'Confirmed',
  'Accepted',
  'Assigned',
  'In Progress',
  'Completed',
  'Cancelled',
  'Rejected',
];

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      required: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const aiClassificationSchema = new mongoose.Schema(
  {
    category: { type: String, trim: true, default: '' },
    problem: { type: String, trim: true, default: '' },
    urgency: {
      type: String,
      enum: ['Low', 'Normal', 'Medium', 'High', 'Urgent', 'Emergency', ''],
      default: '',
    },
    recommendedService: { type: String, trim: true, default: '' },
    confidence: { type: Number, min: 0, max: 1, default: 0 },
    source: {
      type: String,
      enum: ['openai', 'fallback', ''],
      default: '',
    },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      unique: true,
      trim: true,
    },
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
    providerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    problemDescription: {
      type: String,
      required: [true, 'Problem description is required'],
      trim: true,
      minlength: [5, 'Please provide at least 5 characters describing the issue'],
      maxlength: [1000, 'Problem description cannot exceed 1000 characters'],
    },
    appointmentDate: {
      type: Date,
      required: [true, 'Appointment date is required'],
      index: true,
    },
    appointmentTime: {
      type: String,
      required: [true, 'Appointment time slot is required'],
      trim: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Appointment time must be in HH:MM (24h) format'],
    },
    address: {
      type: String,
      required: [true, 'Service address is required'],
      trim: true,
      minlength: [5, 'Address must be at least 5 characters'],
      maxlength: [300, 'Address cannot exceed 300 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Booking price is required'],
      min: [0, 'Price cannot be negative'],
    },
    status: {
      type: String,
      enum: {
        values: BOOKING_STATUSES,
        message: 'Invalid booking status',
      },
      default: 'Pending',
      index: true,
    },
    aiClassification: {
      type: aiClassificationSchema,
      default: null,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ providerId: 1, appointmentDate: 1, appointmentTime: 1 });
bookingSchema.index({ customerId: 1, createdAt: -1 });

bookingSchema.pre('validate', function generateBookingCode(next) {
  if (!this.bookingCode) {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    this.bookingCode = `SSB-${datePart}-${randomPart}`;
  }
  if (this.isNew && this.statusHistory.length === 0) {
    this.statusHistory.push({
      status: this.status,
      changedBy: this.customerId,
      note: 'Booking created',
      changedAt: new Date(),
    });
  }
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);
module.exports.BOOKING_STATUSES = BOOKING_STATUSES;

