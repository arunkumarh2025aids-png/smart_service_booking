const express = require('express');
const {
  aiHealth,
  classifyRequest,
  recommendServicesController,
  customerAssistant,
  bookingAssistant,
} = require('../controllers/aiController');
const { optionalAuth } = require('../middleware/authMiddleware');
const { aiLimiter } = require('../middleware/rateLimiters');
const {
  aiClassifyValidator,
  aiRecommendValidator,
  aiAssistantValidator,
} = require('../validators/validators');

const router = express.Router();

router.get('/health', aiHealth);

router.post('/classify', aiLimiter, optionalAuth, aiClassifyValidator, classifyRequest);
router.post('/classify-request', aiLimiter, optionalAuth, aiClassifyValidator, classifyRequest);

router.post('/recommend', aiLimiter, optionalAuth, aiRecommendValidator, recommendServicesController);
router.post(
  '/recommend-service',
  aiLimiter,
  optionalAuth,
  aiRecommendValidator,
  recommendServicesController
);

router.post('/assistant', aiLimiter, optionalAuth, aiAssistantValidator, customerAssistant);
router.post('/booking-assistant', aiLimiter, optionalAuth, aiClassifyValidator, bookingAssistant);

module.exports = router;

