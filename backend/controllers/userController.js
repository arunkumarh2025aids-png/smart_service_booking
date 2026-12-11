const User = require('../models/User');

/**
 * GET /api/users/profile
 */
const getProfile = async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
};

/**
 * PUT /api/users/profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'phone', 'address', 'specialization'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: { user: updatedUser },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/users/availability (Provider availability settings)
 */
const updateAvailability = async (req, res, next) => {
  try {
    const { workingDays, startTime, endTime, blockedSlots } = req.body;
    const availability = {
      workingDays: Array.isArray(workingDays)
        ? workingDays
        : req.user.availability?.workingDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      startTime: startTime || req.user.availability?.startTime || '09:00',
      endTime: endTime || req.user.availability?.endTime || '18:00',
      blockedSlots: Array.isArray(blockedSlots)
        ? blockedSlots
        : req.user.availability?.blockedSlots || [],
    };

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { availability } },
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      message: 'Availability updated successfully.',
      data: { user: updatedUser },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/users (Admin only)
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (role && ['customer', 'provider', 'admin'].includes(role)) {
      filter.role = role;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        users,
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

module.exports = {
  getProfile,
  updateProfile,
  updateAvailability,
  getAllUsers,
};

