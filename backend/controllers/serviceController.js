const Service = require('../models/Service');
const Category = require('../models/Category');

/**
 * GET /api/services
 */
const getServices = async (req, res, next) => {
  try {
    const {
      search,
      category,
      available,
      minPrice,
      maxPrice,
      providerId,
      page = 1,
      limit = 20,
    } = req.query;

    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (category) {
      if (/^[0-9a-fA-F]{24}$/.test(category)) {
        filter.category = category;
      } else {
        const matchedCat = await Category.findOne({
          $or: [
            { slug: category.toLowerCase() },
            { name: new RegExp(category, 'i') },
          ],
        });
        if (matchedCat) {
          filter.category = matchedCat._id;
        } else {
          return res.status(200).json({
            success: true,
            data: {
              services: [],
              pagination: { total: 0, page: 1, pages: 1 },
            },
          });
        }
      }
    }

    if (available === 'true') filter.isAvailable = true;
    if (available === 'false') filter.isAvailable = false;
    if (providerId) filter.providerId = providerId;

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [services, total] = await Promise.all([
      Service.find(filter)
        .populate('category', 'name slug icon')
        .populate('providerId', 'name specialization')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Service.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        services,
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
 * GET /api/services/:id
 */
const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate('category', 'name slug icon description')
      .populate('providerId', 'name email specialization');

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: { service },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/services (Admin or Provider)
 */
const createService = async (req, res, next) => {
  try {
    const { name, description, category, price, duration, image, isAvailable } = req.body;

    const categoryDoc = await Category.findById(category);
    if (!categoryDoc) {
      return res.status(404).json({
        success: false,
        message: 'Selected category does not exist.',
      });
    }

    const service = await Service.create({
      name,
      description,
      category,
      price,
      duration,
      image: image || '',
      isAvailable: isAvailable !== undefined ? isAvailable : true,
      providerId: req.user.role === 'provider' ? req.user._id : req.body.providerId || null,
    });

    const populated = await service.populate('category', 'name slug icon');

    res.status(201).json({
      success: true,
      message: 'Service created successfully.',
      data: { service: populated },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/services/:id (Admin or owning Provider)
 */
const updateService = async (req, res, next) => {
  try {
    const existing = await Service.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.',
      });
    }

    if (
      req.user.role === 'provider' &&
      String(existing.providerId) !== String(req.user._id)
    ) {
      return res.status(403).json({
        success: false,
        message: 'You can only update services that belong to your provider account.',
      });
    }

    const allowedUpdates = ['name', 'description', 'category', 'price', 'duration', 'image', 'isAvailable'];
    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        existing[key] = req.body[key];
      }
    }

    await existing.save();
    await existing.populate('category', 'name slug icon');

    res.status(200).json({
      success: true,
      message: 'Service updated successfully.',
      data: { service: existing },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/services/:id (Admin)
 */
const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Service deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};

