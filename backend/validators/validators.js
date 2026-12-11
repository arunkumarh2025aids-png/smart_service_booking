const { body, param, validationResult } = require('express-validator');

/**
 * Return HTTP 400 when express-validator detects validation errors.
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array().map((e) => ({
        field: e.path,
        message: e.msg,
      })),
    });
  }
  next();
};

const registerValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email').trim().isEmail().withMessage('Valid email address is required').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['customer', 'provider'])
    .withMessage('Role must be customer or provider'),
  handleValidationErrors,
];

const loginValidator = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors,
];

const serviceValidator = [
  body('name').trim().notEmpty().withMessage('Service name is required'),
  body('description').trim().notEmpty().withMessage('Service description is required'),
  body('category').notEmpty().withMessage('Category ID is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('duration').isInt({ min: 15, max: 1440 }).withMessage('Duration must be 15-1440 minutes'),
  handleValidationErrors,
];

const bookingCreateValidator = [
  body('serviceId').notEmpty().withMessage('Service ID is required').isMongoId().withMessage('Invalid service ID'),
  body('problemDescription')
    .trim()
    .isLength({ min: 5, max: 1000 })
    .withMessage('Problem description must be between 5 and 1000 characters'),
  body('appointmentDate').notEmpty().withMessage('Appointment date is required').isISO8601().withMessage('Valid appointment date (YYYY-MM-DD) is required'),
  body('appointmentTime')
    .trim()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Appointment time must be in HH:MM format'),
  body('address')
    .trim()
    .isLength({ min: 5, max: 300 })
    .withMessage('Address must be between 5 and 300 characters'),
  handleValidationErrors,
];

const bookingUpdateValidator = [
  param('id').isMongoId().withMessage('Invalid booking ID'),
  body('appointmentDate').optional().isISO8601().withMessage('Valid appointment date is required'),
  body('appointmentTime')
    .optional()
    .trim()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Appointment time must be in HH:MM format'),
  body('address').optional().trim().isLength({ min: 5, max: 300 }).withMessage('Address must be 5-300 characters'),
  handleValidationErrors,
];

const aiClassifyValidator = [
  body('request')
    .exists({ checkNull: true })
    .withMessage('Request text is required')
    .isString()
    .withMessage('Request must be a string')
    .trim()
    .notEmpty()
    .withMessage('Request cannot be empty'),
  handleValidationErrors,
];

const aiRecommendValidator = [
  body('request')
    .exists({ checkNull: true })
    .withMessage('Request text is required')
    .isString()
    .withMessage('Request must be a string')
    .trim()
    .notEmpty()
    .withMessage('Request cannot be empty'),
  body('category').optional().isString().trim(),
  handleValidationErrors,
];

const aiAssistantValidator = [
  body('question')
    .exists({ checkNull: true })
    .withMessage('Question is required')
    .isString()
    .withMessage('Question must be a string')
    .trim()
    .notEmpty()
    .withMessage('Question cannot be empty'),
  handleValidationErrors,
];

const reviewValidator = [
  body('bookingId').isMongoId().withMessage('Valid booking ID is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().trim().isLength({ max: 1000 }),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  registerValidator,
  loginValidator,
  serviceValidator,
  bookingCreateValidator,
  bookingUpdateValidator,
  aiClassifyValidator,
  aiRecommendValidator,
  aiAssistantValidator,
  reviewValidator,
};

