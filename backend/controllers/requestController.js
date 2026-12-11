const ServiceRequest = require('../models/ServiceRequest');
const Service = require('../models/Service');
const aiService = require('../services/aiService');

/**
 * POST /api/requests
 */
const createServiceRequest = async (req, res, next) => {
  try {
    const { requestText, preferredDate, preferredTime } = req.body;
    const availableServices = await Service.find({ isAvailable: true })
      .populate('category', 'name')
      .lean();

    const classification = await aiService.classifyServiceRequest({
      requestText,
      availableServices,
    });

    const created = await ServiceRequest.create({
      customerId: req.user._id,
      requestText,
      preferredDate: preferredDate || null,
      preferredTime: preferredTime || '',
      aiClassification: {
        category: classification.category,
        service: classification.service,
        priority: classification.priority,
        urgency: classification.urgency,
        description: classification.description,
        source: classification.source,
      },
      recommendedServiceIds: classification.recommendations
        .map((r) => r.serviceId)
        .filter(Boolean),
    });

    const populated = await ServiceRequest.findById(created._id)
      .populate('recommendedServiceIds', 'name price duration isAvailable')
      .populate('customerId', 'name email');

    res.status(201).json({
      success: true,
      message: 'Service request submitted.',
      data: {
        serviceRequest: populated,
        classification,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/requests
 */
const getServiceRequests = async (req, res, next) => {
  try {
    const filter = req.user.role === 'customer' ? { customerId: req.user._id } : {};
    const requests = await ServiceRequest.find(filter)
      .populate('customerId', 'name email phone')
      .populate('recommendedServiceIds', 'name price duration')
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      data: { requests },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createServiceRequest,
  getServiceRequests,
};

