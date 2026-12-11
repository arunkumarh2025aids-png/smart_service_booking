const Booking = require('../models/Booking');
const Service = require('../models/Service');
const User = require('../models/User');
const ServiceRequest = require('../models/ServiceRequest');
const { createNotification } = require('../services/notificationService');
const {
  ACTIVE_SLOT_STATUSES,
  isValidStatusTransition,
  canRoleSetStatus,
} = require('../utils/bookingStatus');

const normalizeDateToUtcDay = (inputDate) => {
  const date = new Date(inputDate);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
};

const checkProviderConflict = async ({
  providerId,
  appointmentDate,
  appointmentTime,
  excludeBookingId = null,
}) => {
  if (!providerId) return null;

  const provider = await User.findById(providerId);
  if (!provider || provider.role !== 'provider') {
    const err = new Error('Selected provider account was not found.');
    err.statusCode = 404;
    throw err;
  }

  const dateKey = appointmentDate.toISOString().slice(0, 10);
  const isBlocked = (provider.availability?.blockedSlots || []).some(
    (slot) => slot.date === dateKey && slot.time === appointmentTime
  );
  if (isBlocked) {
    const err = new Error('Selected provider is unavailable at this date and time slot.');
    err.statusCode = 409;
    throw err;
  }

  const query = {
    providerId,
    appointmentDate,
    appointmentTime,
    status: { $in: ACTIVE_SLOT_STATUSES },
  };
  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const conflicting = await Booking.findOne(query);
  if (conflicting) {
    const err = new Error(
      'Provider already has an active appointment in this date and time slot.'
    );
    err.statusCode = 409;
    throw err;
  }

  return provider;
};

/**
 * POST /api/bookings
 */
const createBooking = async (req, res, next) => {
  try {
    const {
      serviceId,
      providerId,
      problemDescription,
      appointmentDate,
      appointmentTime,
      address,
      aiClassification,
      serviceRequestId,
    } = req.body;

    const service = await Service.findById(serviceId).populate('category', 'name');
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Selected service not found.',
      });
    }

    if (!service.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'This service is currently unavailable for booking.',
      });
    }

    const normalizedDate = normalizeDateToUtcDay(appointmentDate);
    if (!normalizedDate) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment date.',
      });
    }

    // Prevent duplicate customer booking for same service, date, and time
    const duplicateCustomerBooking = await Booking.findOne({
      customerId: req.user._id,
      serviceId: service._id,
      appointmentDate: normalizedDate,
      appointmentTime,
      status: { $in: ACTIVE_SLOT_STATUSES },
    });

    if (duplicateCustomerBooking) {
      return res.status(409).json({
        success: false,
        message: 'You already have an active booking for this service at the same date and time.',
      });
    }

    const targetProviderId = providerId || service.providerId || null;
    if (targetProviderId) {
      await checkProviderConflict({
        providerId: targetProviderId,
        appointmentDate: normalizedDate,
        appointmentTime,
      });
    }

    const booking = await Booking.create({
      customerId: req.user._id,
      serviceId: service._id,
      providerId: targetProviderId,
      problemDescription,
      appointmentDate: normalizedDate,
      appointmentTime,
      address,
      price: service.price,
      status: targetProviderId ? 'Assigned' : 'Pending',
      aiClassification: aiClassification || null,
      statusHistory: [
        {
          status: targetProviderId ? 'Assigned' : 'Pending',
          changedBy: req.user._id,
          note: targetProviderId
            ? 'Booking created and assigned to service provider'
            : 'Booking submitted and awaiting confirmation',
          changedAt: new Date(),
        },
      ],
    });

    if (serviceRequestId) {
      await ServiceRequest.findByIdAndUpdate(serviceRequestId, {
        status: 'booked',
        bookingId: booking._id,
      });
    }

    await createNotification({
      userId: req.user._id,
      title: 'Booking Created',
      message: `Your booking (${booking.bookingCode}) for ${service.name} on ${normalizedDate
        .toISOString()
        .slice(0, 10)} at ${appointmentTime} has been created.`,
      type: 'booking',
      relatedBookingId: booking._id,
    });

    if (targetProviderId) {
      await createNotification({
        userId: targetProviderId,
        title: 'New Job Assigned',
        message: `New booking (${booking.bookingCode}) for ${service.name} scheduled on ${normalizedDate
          .toISOString()
          .slice(0, 10)} at ${appointmentTime}.`,
        type: 'booking',
        relatedBookingId: booking._id,
      });
    }

    const populated = await Booking.findById(booking._id)
      .populate('serviceId', 'name price duration image category')
      .populate('customerId', 'name email phone address')
      .populate('providerId', 'name email phone specialization');

    res.status(201).json({
      success: true,
      message: 'Booking created successfully.',
      data: { booking: populated },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings/my
 */
const getMyBookings = async (req, res, next) => {
  try {
    const filter =
      req.user.role === 'provider'
        ? { providerId: req.user._id }
        : { customerId: req.user._id };

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const bookings = await Booking.find(filter)
      .populate('serviceId', 'name price duration image')
      .populate('customerId', 'name email phone address')
      .populate('providerId', 'name email phone specialization')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { bookings },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings
 */
const getAllBookings = async (req, res, next) => {
  try {
    const { status, scope, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (req.user.role === 'customer') {
      filter.customerId = req.user._id;
    } else if (req.user.role === 'provider') {
      if (scope === 'available') {
        filter.providerId = null;
        filter.status = { $in: ['Pending', 'Confirmed'] };
      } else {
        filter.$or = [
          { providerId: req.user._id },
          { providerId: null, status: { $in: ['Pending', 'Confirmed'] } },
        ];
      }
    }

    if (status) {
      filter.status = status;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate('serviceId', 'name price duration image')
        .populate('customerId', 'name email phone address')
        .populate('providerId', 'name email phone specialization')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Booking.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        bookings,
        pagination: {
          total,
          page: Number(page),
          pages: Math.ceil(total / Number(limit)) || 1,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings/:id
 */
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate({
        path: 'serviceId',
        select: 'name description price duration image category',
        populate: { path: 'category', select: 'name slug' },
      })
      .populate('customerId', 'name email phone address')
      .populate('providerId', 'name email phone specialization')
      .populate('statusHistory.changedBy', 'name role');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    const isCustomerOwner =
      String(booking.customerId?._id || booking.customerId) === String(req.user._id);
    const isAssignedProvider =
      booking.providerId &&
      String(booking.providerId?._id || booking.providerId) === String(req.user._id);

    if (req.user.role !== 'admin' && !isCustomerOwner && !isAssignedProvider) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this booking.',
      });
    }

    res.status(200).json({
      success: true,
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/bookings/:id (Reschedule, update details, or update status)
 */
const updateBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    const isCustomerOwner = String(booking.customerId) === String(req.user._id);
    const isAssignedProvider =
      booking.providerId && String(booking.providerId) === String(req.user._id);
    const isUnassignedClaimable =
      req.user.role === 'provider' &&
      !booking.providerId &&
      ['Pending', 'Confirmed'].includes(booking.status);

    if (
      req.user.role !== 'admin' &&
      !isCustomerOwner &&
      !isAssignedProvider &&
      !isUnassignedClaimable
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to modify this booking.',
      });
    }

    const { appointmentDate, appointmentTime, address, problemDescription, status, note } =
      req.body;

    // Reschedule or update details
    if (appointmentDate || appointmentTime || address || problemDescription) {
      if (['In Progress', 'Completed', 'Cancelled', 'Rejected'].includes(booking.status)) {
        return res.status(400).json({
          success: false,
          message: `Cannot reschedule or edit a booking with status "${booking.status}".`,
        });
      }

      const nextDate = appointmentDate
        ? normalizeDateToUtcDay(appointmentDate)
        : booking.appointmentDate;
      const nextTime = appointmentTime || booking.appointmentTime;

      if (!nextDate) {
        return res.status(400).json({
          success: false,
          message: 'Invalid appointment date.',
        });
      }

      if (booking.providerId) {
        await checkProviderConflict({
          providerId: booking.providerId,
          appointmentDate: nextDate,
          appointmentTime: nextTime,
          excludeBookingId: booking._id,
        });
      }

      booking.appointmentDate = nextDate;
      booking.appointmentTime = nextTime;
      if (address) booking.address = address;
      if (problemDescription) booking.problemDescription = problemDescription;

      booking.statusHistory.push({
        status: booking.status,
        changedBy: req.user._id,
        note: note || `Rescheduled to ${nextDate.toISOString().slice(0, 10)} at ${nextTime}`,
        changedAt: new Date(),
      });
    }

    if (status && status !== booking.status) {
      if (!canRoleSetStatus(req.user.role, status)) {
        return res.status(403).json({
          success: false,
          message: `Role "${req.user.role}" cannot change booking status to "${status}".`,
        });
      }
      if (!isValidStatusTransition(booking.status, status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from "${booking.status}" to "${status}".`,
        });
      }
      if (isUnassignedClaimable && status === 'Accepted') {
        await checkProviderConflict({
          providerId: req.user._id,
          appointmentDate: booking.appointmentDate,
          appointmentTime: booking.appointmentTime,
          excludeBookingId: booking._id,
        });
        booking.providerId = req.user._id;
      }
      booking.status = status;
      booking.statusHistory.push({
        status,
        changedBy: req.user._id,
        note: note || `Status updated to ${status}`,
        changedAt: new Date(),
      });
    }

    await booking.save();

    const populated = await Booking.findById(booking._id)
      .populate('serviceId', 'name price duration image')
      .populate('customerId', 'name email phone address')
      .populate('providerId', 'name email phone specialization');

    res.status(200).json({
      success: true,
      message: 'Booking updated successfully.',
      data: { booking: populated },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/bookings/:id/status
 */
const updateBookingStatus = async (req, res, next) => {
  try {
    const { status, providerId, note } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    const isCustomerOwner = String(booking.customerId) === String(req.user._id);
    const isAssignedProvider =
      booking.providerId && String(booking.providerId) === String(req.user._id);
    const isClaimableByProvider =
      req.user.role === 'provider' &&
      !booking.providerId &&
      ['Pending', 'Confirmed'].includes(booking.status);

    if (
      req.user.role !== 'admin' &&
      !isCustomerOwner &&
      !isAssignedProvider &&
      !isClaimableByProvider
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this booking.',
      });
    }

    if (status && !canRoleSetStatus(req.user.role, status)) {
      return res.status(403).json({
        success: false,
        message: `Your role (${req.user.role}) cannot set booking status to "${status}".`,
      });
    }

    const nextStatus = status || (providerId ? 'Assigned' : booking.status);

    if (!isValidStatusTransition(booking.status, nextStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid booking status transition from "${booking.status}" to "${nextStatus}".`,
      });
    }

    if (providerId && req.user.role === 'admin') {
      await checkProviderConflict({
        providerId,
        appointmentDate: booking.appointmentDate,
        appointmentTime: booking.appointmentTime,
        excludeBookingId: booking._id,
      });
      booking.providerId = providerId;
    } else if (isClaimableByProvider && nextStatus === 'Accepted') {
      await checkProviderConflict({
        providerId: req.user._id,
        appointmentDate: booking.appointmentDate,
        appointmentTime: booking.appointmentTime,
        excludeBookingId: booking._id,
      });
      booking.providerId = req.user._id;
    }

    booking.status = nextStatus;
    booking.statusHistory.push({
      status: nextStatus,
      changedBy: req.user._id,
      note: note || `Status changed to ${nextStatus}`,
      changedAt: new Date(),
    });

    await booking.save();

    await createNotification({
      userId: booking.customerId,
      title: `Booking ${nextStatus}`,
      message: `Your booking ${booking.bookingCode} is now "${nextStatus}".`,
      type: 'status',
      relatedBookingId: booking._id,
    });

    const populated = await Booking.findById(booking._id)
      .populate('serviceId', 'name price duration image')
      .populate('customerId', 'name email phone address')
      .populate('providerId', 'name email phone specialization');

    res.status(200).json({
      success: true,
      message: `Booking status updated to ${nextStatus}.`,
      data: { booking: populated },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/bookings/:id/cancel
 */
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    const isOwner = String(booking.customerId) === String(req.user._id);
    if (req.user.role !== 'admin' && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this booking.',
      });
    }

    if (!isValidStatusTransition(booking.status, 'Cancelled')) {
      return res.status(400).json({
        success: false,
        message: `Bookings in "${booking.status}" status cannot be cancelled.`,
      });
    }

    booking.status = 'Cancelled';
    booking.cancellationReason = req.body.reason || 'Cancelled by user';
    booking.statusHistory.push({
      status: 'Cancelled',
      changedBy: req.user._id,
      note: booking.cancellationReason,
      changedAt: new Date(),
    });

    await booking.save();

    await createNotification({
      userId: booking.customerId,
      title: 'Booking Cancelled',
      message: `Booking ${booking.bookingCode} has been cancelled.`,
      type: 'status',
      relatedBookingId: booking._id,
    });

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully.',
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/bookings/:id
 */
const deleteBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    const isOwner = String(booking.customerId) === String(req.user._id);
    if (req.user.role !== 'admin' && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this booking.',
      });
    }

    if (req.user.role !== 'admin' && !isValidStatusTransition(booking.status, 'Cancelled')) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel or delete booking with status "${booking.status}".`,
      });
    }

    if (req.user.role === 'admin') {
      await Booking.findByIdAndDelete(booking._id);
      return res.status(200).json({
        success: true,
        message: 'Booking deleted successfully.',
      });
    }

    booking.status = 'Cancelled';
    booking.cancellationReason = req.body?.reason || 'Cancelled via delete request';
    booking.statusHistory.push({
      status: 'Cancelled',
      changedBy: req.user._id,
      note: booking.cancellationReason,
      changedAt: new Date(),
    });
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully.',
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingById,
  updateBooking,
  updateBookingStatus,
  cancelBooking,
  deleteBooking,
};

