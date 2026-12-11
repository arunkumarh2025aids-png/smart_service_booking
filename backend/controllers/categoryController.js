const Category = require('../models/Category');
const Service = require('../models/Service');

/**
 * GET /api/categories
 */
const getCategories = async (req, res, next) => {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const filter = includeInactive ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ name: 1 });

    res.status(200).json({
      success: true,
      data: { categories },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/categories (Admin)
 */
const createCategory = async (req, res, next) => {
  try {
    const { name, description, icon, isActive } = req.body;
    const existing = await Category.findOne({ name: new RegExp(`^${name.trim()}$`, 'i') });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Category already exists.',
      });
    }

    const category = await Category.create({
      name,
      description: description || '',
      icon: icon || 'Wrench',
      isActive: isActive !== undefined ? isActive : true,
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      data: { category },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/categories/:id (Admin)
 */
const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Category updated successfully.',
      data: { category },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/categories/:id (Admin)
 */
const deleteCategory = async (req, res, next) => {
  try {
    const linkedServices = await Service.countDocuments({ category: req.params.id });
    if (linkedServices > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a category that still has services assigned to it.',
      });
    }

    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};

