const OpenAI = require('openai');
const env = require('../config/env');
const SERVICE_KNOWLEDGE_BASE = require('../src/data');

const ALLOWED_PRIORITIES = ['Low', 'Medium', 'High', 'Emergency'];
const ALLOWED_URGENCIES = ['Low', 'Normal', 'Medium', 'High', 'Urgent', 'Emergency'];

/**
 * Create an OpenAI client when OPENAI_API_KEY is configured.
 * Kept as a factory so unit tests can mock OpenAI cleanly.
 */
const createOpenAIClient = () => {
  const apiKey = process.env.OPENAI_API_KEY || env.openAiApiKey;
  if (!apiKey || apiKey === 'your_openai_api_key_here') {
    return null;
  }
  return new OpenAI({ apiKey });
};

/**
 * Return AI service readiness and non-secret configuration metadata.
 */
const getAiHealth = () => {
  const apiKey = process.env.OPENAI_API_KEY || env.openAiApiKey;
  const configured = Boolean(apiKey && apiKey !== 'your_openai_api_key_here');

  return {
    configured,
    provider: 'openai',
    model: process.env.OPENAI_MODEL || env.openAiModel || 'gpt-4o-mini',
    mode: configured ? 'openai' : 'fallback',
    fallbackAvailable: true,
    knowledgeBaseCount: SERVICE_KNOWLEDGE_BASE.length,
    status: 'operational',
  };
};

/**
 * Score how well a text query matches a knowledge-base entry or database service.
 */
const scoreTextMatch = (query, terms = []) => {
  const normalizedQuery = String(query || '').toLowerCase();
  if (!normalizedQuery.trim()) return 0;

  let score = 0;
  for (const rawTerm of terms) {
    const term = String(rawTerm || '').toLowerCase().trim();
    if (!term) continue;
    if (normalizedQuery.includes(term)) {
      score += term.includes(' ') ? 4 : 2;
    } else {
      const words = term.split(/\s+/).filter((w) => w.length > 2);
      for (const word of words) {
        if (normalizedQuery.includes(word)) {
          score += 1;
        }
      }
    }
  }
  return score;
};

/**
 * Match database services against a query and/or preferred category.
 * Only returns actual services passed in from MongoDB — never invents prices or availability.
 */
const findMatchingDbServices = (query, availableServices = [], preferredCategory = '') => {
  const categoryLower = String(preferredCategory || '').toLowerCase().trim();

  const scored = (availableServices || [])
    .filter((svc) => svc && svc.isAvailable !== false)
    .map((svc) => {
      const catName =
        typeof svc.category === 'object' && svc.category !== null
          ? svc.category.name || ''
          : String(svc.category || '');

      let score = scoreTextMatch(query, [
        svc.name,
        svc.description,
        catName,
      ]);

      if (categoryLower && catName.toLowerCase().includes(categoryLower)) {
        score += 5;
      }

      return { svc, catName, score };
    })
    .sort((a, b) => b.score - a.score);

  const positiveMatches = scored.filter((item) => item.score > 0);
  return (positiveMatches.length > 0 ? positiveMatches : scored.slice(0, 3)).slice(0, 3);
};

/**
 * Match the best knowledge-base records for context grounding and fallback classification.
 */
const findMatchingKnowledgeRecords = (query, preferredCategory = '') => {
  const categoryLower = String(preferredCategory || '').toLowerCase().trim();

  return SERVICE_KNOWLEDGE_BASE.map((record) => {
    let score = scoreTextMatch(query, [
      record.category,
      record.serviceName,
      record.description,
      ...(record.keywords || []),
    ]);
    if (categoryLower && record.category.toLowerCase().includes(categoryLower)) {
      score += 4;
    }
    return { record, score };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
};

/**
 * Detect urgency and priority conservatively from natural language.
 */
const inferUrgencyFromText = (text) => {
  const lower = String(text || '').toLowerCase();
  if (/(flood|burst|fire|spark|smoke|burning|shock|emergency|immediately|asap)/.test(lower)) {
    return { priority: 'High', urgency: 'Urgent' };
  }
  if (/(today|tomorrow|leaking|not cooling|broken|stopped|urgent)/.test(lower)) {
    return { priority: 'Medium', urgency: 'Normal' };
  }
  return { priority: 'Low', urgency: 'Low' };
};

/**
 * Summarize a customer request into a concise one-line description.
 */
const summarizeCustomerRequest = (requestText) => {
  const cleaned = String(requestText || '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  if (cleaned.length <= 140) return cleaned;
  return `${cleaned.slice(0, 137)}...`;
};

/**
 * Validate and sanitize LLM JSON output against allowed enums and real database services.
 */
const validateClassificationOutput = (rawOutput, requestText, availableServices = []) => {
  if (!rawOutput || typeof rawOutput !== 'object' || Array.isArray(rawOutput)) {
    throw new Error('AI response is not a valid JSON object.');
  }

  const category =
    typeof rawOutput.category === 'string' && rawOutput.category.trim()
      ? rawOutput.category.trim()
      : '';
  const description =
    typeof rawOutput.description === 'string' && rawOutput.description.trim()
      ? rawOutput.description.trim()
      : summarizeCustomerRequest(requestText);

  if (!category) {
    throw new Error('AI response is missing a valid category.');
  }

  const priority = ALLOWED_PRIORITIES.includes(rawOutput.priority)
    ? rawOutput.priority
    : 'Medium';
  const urgency = ALLOWED_URGENCIES.includes(rawOutput.urgency)
    ? rawOutput.urgency
    : 'Normal';

  const confidenceRaw = Number(rawOutput.confidence);
  const confidence =
    Number.isFinite(confidenceRaw) && confidenceRaw >= 0 && confidenceRaw <= 1
      ? Number(confidenceRaw.toFixed(2))
      : 0.85;

  const dbMatches = findMatchingDbServices(requestText, availableServices, category);
  const availableByName = new Map(
    (availableServices || [])
      .filter((s) => s && s.isAvailable !== false)
      .map((s) => [String(s.name).toLowerCase(), s])
  );

  const sanitizedRecommendations = [];
  if (Array.isArray(rawOutput.recommendations)) {
    for (const rec of rawOutput.recommendations) {
      if (!rec || typeof rec !== 'object') continue;
      const requestedName = String(rec.serviceName || rec.name || '').trim();
      const matchedDb =
        availableByName.get(requestedName.toLowerCase()) ||
        (availableServices || []).find(
          (s) =>
            s &&
            s.isAvailable !== false &&
            requestedName &&
            s.name.toLowerCase().includes(requestedName.toLowerCase())
        );

      if (matchedDb && !sanitizedRecommendations.some((r) => String(r.serviceId) === String(matchedDb._id))) {
        sanitizedRecommendations.push({
          serviceId: matchedDb._id,
          serviceName: matchedDb.name,
          category:
            typeof matchedDb.category === 'object' && matchedDb.category !== null
              ? matchedDb.category.name
              : category,
          price: matchedDb.price,
          duration: matchedDb.duration,
          reason:
            typeof rec.reason === 'string' && rec.reason.trim()
              ? rec.reason.trim()
              : `Matches your ${category} request.`,
        });
      }
    }
  }

  if (sanitizedRecommendations.length === 0) {
    for (const item of dbMatches) {
      sanitizedRecommendations.push({
        serviceId: item.svc._id,
        serviceName: item.svc.name,
        category: item.catName || category,
        price: item.svc.price,
        duration: item.svc.duration,
        reason: `Available in our catalog for ${item.catName || category} issues.`,
      });
    }
  }

  const primaryService =
    sanitizedRecommendations[0]?.serviceName ||
    (typeof rawOutput.service === 'string' && rawOutput.service.trim()) ||
    'General Service Consultation';

  return {
    category,
    service: primaryService,
    priority,
    urgency,
    description,
    confidence,
    recommendations: sanitizedRecommendations,
  };
};

/**
 * Deterministic keyword-based fallback classification when OpenAI is unavailable.
 */
const buildFallbackClassification = (requestText, availableServices = [], reason = '') => {
  const kbMatches = findMatchingKnowledgeRecords(requestText);
  const topKb = kbMatches[0]?.score > 0 ? kbMatches[0].record : null;
  const inferred = inferUrgencyFromText(requestText);

  const category = topKb ? topKb.category : 'General Service';
  const dbMatches = findMatchingDbServices(requestText, availableServices, category);

  const recommendations = dbMatches.map(({ svc, catName }) => ({
    serviceId: svc._id,
    serviceName: svc.name,
    category: catName || category,
    price: svc.price,
    duration: svc.duration,
    reason: `Matched from available ${catName || category} services based on your description.`,
  }));

  return {
    category,
    service: recommendations[0]?.serviceName || topKb?.serviceName || 'General Service Inquiry',
    priority: inferred.priority,
    urgency: inferred.urgency,
    description: summarizeCustomerRequest(requestText),
    confidence: topKb ? 0.72 : 0.45,
    recommendations,
    source: 'fallback',
    fallbackReason: reason || 'OpenAI API key not configured; using knowledge-base fallback.',
  };
};

/**
 * Classify a natural-language customer service request into structured JSON.
 */
const classifyServiceRequest = async ({ requestText, availableServices = [] }) => {
  if (!requestText || typeof requestText !== 'string' || !requestText.trim()) {
    const error = new Error('Request description is required for classification.');
    error.statusCode = 400;
    throw error;
  }

  const client = createOpenAIClient();
  if (!client) {
    return buildFallbackClassification(requestText, availableServices);
  }

  const catalogSummary = (availableServices || [])
    .filter((s) => s && s.isAvailable !== false)
    .map((s) => ({
      name: s.name,
      category: typeof s.category === 'object' && s.category !== null ? s.category.name : s.category,
      price: s.price,
      duration: s.duration,
    }));

  const kbContext = findMatchingKnowledgeRecords(requestText).map((m) => ({
    category: m.record.category,
    serviceName: m.record.serviceName,
    description: m.record.description,
  }));

  try {
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || env.openAiModel || 'gpt-4o-mini',
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'You are a service classification assistant for Smart Service Booking. ' +
            'Classify the customer problem and recommend ONLY services that exist in the provided database catalog. ' +
            'Never invent prices or availability. Return strictly valid JSON with keys: ' +
            'category, service, priority (Low|Medium|High|Emergency), urgency (Low|Normal|Medium|High|Urgent|Emergency), ' +
            'description, confidence (0 to 1), recommendations (array of { serviceName, reason }).',
        },
        {
          role: 'user',
          content: JSON.stringify({
            customerRequest: requestText.trim(),
            databaseServices: catalogSummary,
            knowledgeBaseHints: kbContext,
          }),
        },
      ],
    });

    const rawText = completion?.choices?.[0]?.message?.content;
    if (!rawText) {
      throw new Error('Empty response received from OpenAI.');
    }

    const parsed = JSON.parse(rawText);
    const validated = validateClassificationOutput(parsed, requestText, availableServices);

    return {
      ...validated,
      source: 'openai',
    };
  } catch (error) {
    return buildFallbackClassification(
      requestText,
      availableServices,
      `OpenAI unavailable (${error.message}); using knowledge-base fallback.`
    );
  }
};

/**
 * Recommend available MongoDB services for a customer problem and optional category filter.
 */
const recommendServices = async ({ requestText, category = '', availableServices = [] }) => {
  if (!requestText || typeof requestText !== 'string' || !requestText.trim()) {
    const error = new Error('Request description is required for recommendations.');
    error.statusCode = 400;
    throw error;
  }

  const filteredByCategory = category
    ? availableServices.filter((svc) => {
        const catName =
          typeof svc.category === 'object' && svc.category !== null
            ? svc.category.name || ''
            : String(svc.category || '');
        return catName.toLowerCase().includes(category.toLowerCase().trim());
      })
    : availableServices;

  const candidateServices =
    filteredByCategory.length > 0 ? filteredByCategory : availableServices;

  const classification = await classifyServiceRequest({
    requestText,
    availableServices: candidateServices,
  });

  const matchedDetails = classification.recommendations.map((rec) => {
    const dbService = candidateServices.find(
      (s) => String(s._id) === String(rec.serviceId)
    );
    return {
      _id: dbService?._id || rec.serviceId,
      name: dbService?.name || rec.serviceName,
      category: rec.category,
      description: dbService?.description || '',
      price: dbService?.price ?? rec.price,
      duration: dbService?.duration ?? rec.duration,
      isAvailable: dbService?.isAvailable ?? true,
      rating: dbService?.rating ?? 0,
      reason: rec.reason,
    };
  });

  return {
    category: category || classification.category,
    priority: classification.priority,
    urgency: classification.urgency,
    summary: classification.description,
    recommendations: matchedDetails,
    source: classification.source,
    ...(classification.fallbackReason ? { fallbackReason: classification.fallbackReason } : {}),
  };
};

/**
 * Answer customer questions using real application policies, knowledge base, and live catalog.
 */
const answerCustomerQuestion = async ({ question, availableServices = [] }) => {
  if (!question || typeof question !== 'string' || !question.trim()) {
    const error = new Error('Question is required.');
    error.statusCode = 400;
    throw error;
  }

  const kbMatches = findMatchingKnowledgeRecords(question);
  const dbMatches = findMatchingDbServices(question, availableServices);

  const appPolicies = [
    'Bookings start in Pending status until confirmed/assigned.',
    'Customers can cancel eligible bookings (Pending, Confirmed, Accepted, Assigned) from My Bookings.',
    'Customers can reschedule appointment date and time before service starts, subject to slot availability.',
    'Service prices and durations always come from the verified service catalog; AI never modifies prices or auto-confirms bookings.',
  ];

  const client = createOpenAIClient();
  if (client) {
    try {
      const completion = await client.chat.completions.create({
        model: process.env.OPENAI_MODEL || env.openAiModel || 'gpt-4o-mini',
        temperature: 0.3,
        messages: [
          {
            role: 'system',
            content:
              'You are a helpful customer support assistant for Smart Service Booking. ' +
              'Answer clearly and concisely using ONLY the provided application policies, knowledge base entries, and available database services. ' +
              'Never invent prices, policies, or availability.',
          },
          {
            role: 'user',
            content: JSON.stringify({
              question: question.trim(),
              policies: appPolicies,
              relevantKnowledge: kbMatches.map((m) => m.record),
              relevantDatabaseServices: dbMatches.map((m) => ({
                name: m.svc.name,
                category: m.catName,
                price: m.svc.price,
                duration: m.svc.duration,
                isAvailable: m.svc.isAvailable,
              })),
            }),
          },
        ],
      });

      const answer = completion?.choices?.[0]?.message?.content?.trim();
      if (answer) {
        return {
          answer,
          relatedServices: dbMatches.map((m) => ({
            _id: m.svc._id,
            name: m.svc.name,
            price: m.svc.price,
            duration: m.svc.duration,
          })),
          source: 'openai',
        };
      }
    } catch (error) {
      // Fall through to grounded fallback answer
    }
  }

  const lower = question.toLowerCase();
  let answer = '';

  if (lower.includes('cancel')) {
    answer =
      'You can cancel a booking from "My Bookings" (or Booking Details) as long as it has not started yet (Pending, Confirmed, Accepted, or Assigned status).';
  } else if (lower.includes('reschedule') || lower.includes('change date') || lower.includes('change time')) {
    answer =
      'You can reschedule your appointment date and time from "My Bookings" before the job moves to In Progress, subject to time-slot availability.';
  } else if (lower.includes('track') || lower.includes('status')) {
    answer =
      'Open any booking in "My Bookings" to view the live status badge, assigned provider details, and full step-by-step booking timeline.';
  } else if (kbMatches[0]?.score > 0) {
    const top = kbMatches[0].record;
    answer = `${top.serviceName} (${top.category}): ${top.description} You can select a matching service below and confirm your preferred date and time slot.`;
  } else {
    answer =
      'You can browse our verified services, describe your issue in the AI Assistant for a recommendation, and confirm your appointment date and time slot on the booking review step.';
  }

  return {
    answer,
    relatedServices: dbMatches.map((m) => ({
      _id: m.svc._id,
      name: m.svc.name,
      price: m.svc.price,
      duration: m.svc.duration,
    })),
    source: 'fallback',
  };
};

/**
 * Extract a booking draft (category, problem, preferred date/time, urgency) from natural language.
 * Never auto-confirms or creates a booking without explicit customer confirmation.
 */
const extractBookingDraft = async ({ requestText, availableServices = [] }) => {
  const classification = await classifyServiceRequest({ requestText, availableServices });
  const lower = String(requestText || '').toLowerCase();

  const today = new Date();
  let preferredDate = today.toISOString().slice(0, 10);
  if (lower.includes('tomorrow')) {
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
    preferredDate = tomorrow.toISOString().slice(0, 10);
  }

  let preferredTime = '10:00';
  if (lower.includes('afternoon')) preferredTime = '14:00';
  else if (lower.includes('evening')) preferredTime = '17:00';
  else if (lower.includes('morning')) preferredTime = '09:00';

  return {
    requiresConfirmation: true,
    extractedBooking: {
      serviceCategory: classification.category,
      recommendedServiceId: classification.recommendations[0]?.serviceId || null,
      recommendedServiceName: classification.recommendations[0]?.serviceName || classification.service,
      problemDescription: classification.description,
      preferredDate,
      preferredTime,
      urgency: classification.urgency,
      priority: classification.priority,
    },
    recommendations: classification.recommendations,
    source: classification.source,
  };
};

module.exports = {
  createOpenAIClient,
  getAiHealth,
  classifyServiceRequest,
  recommendServices,
  answerCustomerQuestion,
  extractBookingDraft,
  summarizeCustomerRequest,
  validateClassificationOutput,
  buildFallbackClassification,
};

