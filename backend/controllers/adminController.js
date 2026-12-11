const User = require('../models/User');
const Service = require('../models/Service');
const Category = require('../models/Category');
const Booking = require('../models/Booking');

/**
 * GET /api/admin/dashboard
 */
const getDashboardStats = async (_req, res, next) => {
  try {
    const [
      totalCustomers,
      totalProviders,
      totalServices,
      totalCategories,
      totalBookings,
      pendingBookings,
      completedBookings,
      revenueAgg,
      recentBookings,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'provider' }),
      Service.countDocuments(),
      Category.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'Pending' }),
      Booking.countDocuments({ status: 'Completed' }),
      Booking.aggregate([
        { $match: { status: 'Completed' } },
        { $group: { _id: null, totalRevenue: { $sum: '$price' } } },
      ]),
      Booking.find()
        .populate('customerId', 'name email')
        .populate('serviceId', 'name price')
        .populate('providerId', 'name')
        .sort({ createdAt: -1 })
        .limit(8),
    ]);

    const totalRevenue = revenueAgg[0]?.totalRevenue || 0;

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalCustomers,
          totalProviders,
          totalServices,
          totalCategories,
          totalBookings,
          pendingBookings,
          completedBookings,
          totalRevenue,
        },
        recentBookings,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/analytics
 */
const getAnalytics = async (_req, res, next) => {
  try {
    const [bookingsByStatus, revenueByMonth, bookingsByCategory] = await Promise.all([
      Booking.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $project: { _id: 0, status: '$_id', count: 1 } },
      ]),
      Booking.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            bookings: { $sum: 1 },
            revenue: {
              $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, '$price', 0] },
            },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        {
          $project: {
            _id: 0,
            period: {
              $concat: [
                { $toString: '$_id.year' },
                '-',
                {
                  $cond: [
                    { $lt: ['$_id.month', 10] },
                    { $concat: ['0', { $toString: '$_id.month' }] },
                    { $toString: '$_id.month' },
                  ],
                },
              ],
            },
            bookings: 1,
            revenue: 1,
          },
        },
      ]),
      Booking.aggregate([
        {
          $lookup: {
            from: 'services',
            localField: 'serviceId',
            foreignField: '_id',
            as: 'service',
          },
        },
        { $unwind: '$service' },
        {
          $lookup: {
            from: 'categories',
            localField: 'service.category',
            foreignField: '_id',
            as: 'category',
          },
        },
        { $unwind: '$category' },
        {
          $group: {
            _id: '$category.name',
            count: { $sum: 1 },
            revenue: { $sum: '$price' },
          },
        },
        { $project: { _id: 0, category: '$_id', count: 1, revenue: 1 } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        bookingsByStatus,
        revenueByMonth,
        bookingsByCategory,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/bookings
 */
const getAdminBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 25 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate('customerId', 'name email phone')
        .populate('serviceId', 'name price duration')
        .populate('providerId', 'name email specialization')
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
 * GET /api/admin/users
 */
const getAdminUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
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

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      data: { users },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/admin/users/:id
 */
const updateUserByAdmin = async (req, res, next) => {
  try {
    const allowed = {};
    if (req.body.isActive !== undefined) allowed.isActive = Boolean(req.body.isActive);
    if (req.body.role && ['customer', 'provider', 'admin'].includes(req.body.role)) {
      allowed.role = req.body.role;
    }
    if (req.body.specialization !== undefined) {
      allowed.specialization = req.body.specialization;
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: allowed },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAnalytics,
  getAdminBookings,
  getAdminUsers,
  updateUserByAdmin,
};

