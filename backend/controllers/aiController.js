const mongoose = require('mongoose');
const Service = require('../models/Service');
const ServiceRequest = require('../models/ServiceRequest');
const aiService = require('../services/aiService');

const loadCatalogSafely = async () => {
  if (mongoose.connection.readyState !== 1) {
    return [];
  }
  try {
    return await Service.find({ isAvailable: true })
      .populate('category', 'name slug')
      .lean();
  } catch (error) {
    return [];
  }
};

/**
 * GET /api/ai/health
 */
const aiHealth = (_req, res) => {
  const health = aiService.getAiHealth();
  res.status(200).json({
    success: true,
    ...health,
    data: health,
  });
};

/**
 * POST /api/ai/classify (and /api/ai/classify-request)
 */
const classifyRequest = async (req, res, next) => {
  try {
    const requestText = req.body.request;
    const availableServices = await loadCatalogSafely();
    const result = await aiService.classifyServiceRequest({
      requestText,
      availableServices,
    });

    if (mongoose.connection.readyState === 1 && (req.user?._id || req.body.userId)) {
      try {
        await ServiceRequest.create({
          customerId: req.user?._id || null,
          externalUserId: req.body.userId || '',
          requestText,
          aiClassification: {
            category: result.category,
            service: result.service,
            priority: result.priority,
            urgency: result.urgency,
            description: result.description,
            source: result.source,
          },
          recommendedServiceIds: result.recommendations
            .map((r) => r.serviceId)
            .filter(Boolean),
        });
      } catch (_logErr) {
        // Non-blocking request logging
      }
    }

    res.status(200).json({
      success: true,
      category: result.category,
      service: result.service,
      priority: result.priority,
      urgency: result.urgency,
      description: result.description,
      confidence: result.confidence,
      recommendations: result.recommendations,
      source: result.source,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/ai/recommend (and /api/ai/recommend-service)
 */
const recommendServicesController = async (req, res, next) => {
  try {
    const { request: requestText, category } = req.body;
    const availableServices = await loadCatalogSafely();
    const result = await aiService.recommendServices({
      requestText,
      category,
      availableServices,
    });

    res.status(200).json({
      success: true,
      category: result.category,
      priority: result.priority,
      urgency: result.urgency,
      summary: result.summary,
      recommendations: result.recommendations,
      source: result.source,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/ai/assistant
 */
const customerAssistant = async (req, res, next) => {
  try {
    const { question } = req.body;
    const availableServices = await loadCatalogSafely();
    const result = await aiService.answerCustomerQuestion({
      question,
      availableServices,
    });

    res.status(200).json({
      success: true,
      answer: result.answer,
      relatedServices: result.relatedServices,
      source: result.source,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/ai/booking-assistant
 */
const bookingAssistant = async (req, res, next) => {
  try {
    const requestText = req.body.request;
    const availableServices = await loadCatalogSafely();
    const result = await aiService.extractBookingDraft({
      requestText,
      availableServices,
    });

    res.status(200).json({
      success: true,
      ...result,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  aiHealth,
  classifyRequest,
  recommendServicesController,
  customerAssistant,
  bookingAssistant,
};

