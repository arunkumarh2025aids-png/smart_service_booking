const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

// Mock OpenAI SDK so unit tests never make real network calls
const mockCreateCompletion = jest.fn();
jest.mock('openai', () => {
  return jest.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: mockCreateCompletion,
      },
    },
  }));
});

// Mock Mongoose models & Notification helper for isolated testing
jest.mock('../../models/User');
jest.mock('../../models/Service');
jest.mock('../../models/Booking');
jest.mock('../../models/ServiceRequest');
jest.mock('../../services/notificationService', () => ({
  createNotification: jest.fn().mockResolvedValue(null),
}));

const app = require('../../app');
const User = require('../../models/User');
const Service = require('../../models/Service');
const Booking = require('../../models/Booking');
const ServiceRequest = require('../../models/ServiceRequest');
const { connectDB } = require('../../config/db');
const aiService = require('../../services/aiService');

const CUSTOMER_ID = '507f1f77bcf86cd799439011';
const OTHER_CUSTOMER_ID = '507f1f77bcf86cd799439012';
const SERVICE_ID = '507f1f77bcf86cd799439021';
const BOOKING_ID = '507f1f77bcf86cd799439031';

const SAMPLE_DB_SERVICES = [
  {
    _id: SERVICE_ID,
    name: 'Leak & Pipe Fitting Repair',
    description: 'Fix leaking kitchen taps and pipes.',
    category: { _id: '507f1f77bcf86cd799439091', name: 'Plumbing', slug: 'plumbing' },
    price: 55,
    duration: 60,
    isAvailable: true,
    rating: 4.8,
  },
  {
    _id: '507f1f77bcf86cd799439022',
    name: 'AC General Service & Cooling Check',
    description: 'AC coil cleaning and cooling diagnostics.',
    category: { _id: '507f1f77bcf86cd799439092', name: 'AC Servicing', slug: 'ac-servicing' },
    price: 70,
    duration: 75,
    isAvailable: true,
    rating: 4.9,
  },
  {
    _id: '507f1f77bcf86cd799439023',
    name: 'Full Home Deep Cleaning',
    description: 'Deep house cleaning and sanitization.',
    category: { _id: '507f1f77bcf86cd799439093', name: 'Home Cleaning', slug: 'home-cleaning' },
    price: 120,
    duration: 180,
    isAvailable: true,
    rating: 4.7,
  },
];

const createChainableQuery = (result) => {
  const query = {
    select: jest.fn().mockReturnThis(),
    populate: jest.fn().mockReturnThis(),
    sort: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    lean: jest.fn().mockResolvedValue(result),
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };
  return query;
};

describe('Smart Service Booking API - Automated Test Suite', () => {
  let customerToken;

  beforeAll(() => {
    process.env.JWT_SECRET = 'test_jwt_secret_key_for_jest_suite_12345';
    process.env.OPENAI_API_KEY = 'sk-test-mock-key';
    customerToken = jwt.sign(
      { id: CUSTOMER_ID, role: 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mongoose.connection.readyState = 1;

    User.findById.mockImplementation((id) =>
      createChainableQuery({
        _id: id,
        name: 'Test Customer',
        email: 'customer@example.com',
        role: 'customer',
        isActive: true,
      })
    );

    Service.find.mockImplementation(() => createChainableQuery(SAMPLE_DB_SERVICES));
    Service.countDocuments.mockResolvedValue(SAMPLE_DB_SERVICES.length);
    ServiceRequest.create.mockResolvedValue({ _id: '507f1f77bcf86cd799439041' });
  });

  test('1. AI health endpoint returns HTTP 200 without exposing secrets', async () => {
    const res = await request(app).get('/api/ai/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.provider).toBe('openai');
    expect(res.body.knowledgeBaseCount).toBeGreaterThanOrEqual(30);
    expect(JSON.stringify(res.body)).not.toContain('sk-test-mock-key');
  });

  test('2. Valid AI classification request returns HTTP 200', async () => {
    mockCreateCompletion.mockResolvedValueOnce({
      choices: [
        {
          message: {
            content: JSON.stringify({
              category: 'Plumbing',
              service: 'Leak & Pipe Fitting Repair',
              priority: 'Medium',
              urgency: 'Normal',
              description: 'Customer requires kitchen tap leak repair.',
              confidence: 0.94,
              recommendations: [
                {
                  serviceName: 'Leak & Pipe Fitting Repair',
                  reason: 'Directly addresses a leaking kitchen tap.',
                },
              ],
            }),
          },
        },
      ],
    });

    const res = await request(app).post('/api/ai/classify').send({
      request: 'I have a leaking kitchen tap. I need someone to repair it tomorrow.',
      userId: 'USER001',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.category).toBe('Plumbing');
    expect(res.body.source).toBe('openai');
  });

  test('3. Missing AI classification request returns HTTP 400', async () => {
    const res = await request(app).post('/api/ai/classify').send({});
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('4. Empty AI classification request returns HTTP 400', async () => {
    const res = await request(app).post('/api/ai/classify').send({ request: '   ' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('5. AI recommendations contain valid database services', async () => {
    mockCreateCompletion.mockResolvedValueOnce({
      choices: [
        {
          message: {
            content: JSON.stringify({
              category: 'Home Cleaning',
              service: 'Full Home Deep Cleaning',
              priority: 'Low',
              urgency: 'Normal',
              description: 'Customer wants house cleaning.',
              recommendations: [
                {
                  serviceName: 'Full Home Deep Cleaning',
                  reason: 'Matches full-home cleaning requirements.',
                },
              ],
            }),
          },
        },
      ],
    });

    const res = await request(app).post('/api/ai/recommend').send({
      request: 'I need to clean my house.',
      category: 'Cleaning',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.recommendations)).toBe(true);
    expect(res.body.recommendations.length).toBeGreaterThan(0);
    expect(res.body.recommendations[0].name).toBe('Full Home Deep Cleaning');
    expect(res.body.recommendations[0].price).toBe(120);
  });

  test('6. AI classification response contains the expected structure', async () => {
    mockCreateCompletion.mockResolvedValueOnce({
      choices: [
        {
          message: {
            content: JSON.stringify({
              category: 'AC Servicing',
              service: 'AC General Service & Cooling Check',
              priority: 'Medium',
              urgency: 'Normal',
              description: 'Customer needs AC repair for poor cooling.',
              confidence: 0.91,
              recommendations: [
                {
                  serviceName: 'AC General Service & Cooling Check',
                  reason: 'Checks cooling performance and cleans filters.',
                },
              ],
            }),
          },
        },
      ],
    });

    const res = await request(app).post('/api/ai/classify').send({
      request: 'My AC is not cooling properly.',
      userId: 'USER001',
    });

    expect(res.status).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining({
        success: true,
        category: expect.any(String),
        priority: expect.any(String),
        description: expect.any(String),
        recommendations: expect.any(Array),
      })
    );
  });

  test('7. Invalid AI output is handled safely', async () => {
    expect(() =>
      aiService.validateClassificationOutput(
        { invalidField: true },
        'My tap is broken',
        SAMPLE_DB_SERVICES
      )
    ).toThrow('AI response is missing a valid category.');

    // Malformed non-JSON from OpenAI triggers safe fallback in endpoint
    mockCreateCompletion.mockResolvedValueOnce({
      choices: [{ message: { content: 'NOT_VALID_JSON{{{' } }],
    });

    const res = await request(app).post('/api/ai/classify').send({
      request: 'My AC is not cooling properly.',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.source).toBe('fallback');
    expect(res.body.category).toBeTruthy();
  });

  test('8. OpenAI API failures are handled gracefully', async () => {
    mockCreateCompletion.mockRejectedValueOnce(new Error('OpenAI rate limit exceeded'));

    const res = await request(app).post('/api/ai/classify').send({
      request: 'My kitchen tap is leaking water.',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.source).toBe('fallback');
    expect(res.body.category).toBe('Plumbing');
  });

  test('9. MongoDB connection failures are handled gracefully', async () => {
    const connectSpy = jest
      .spyOn(mongoose, 'connect')
      .mockRejectedValueOnce(new Error('Atlas connection refused'));

    process.env.MONGODB_URI = 'mongodb+srv://mock:mock@cluster.example.net/test';
    const envModule = require('../../config/env');
    envModule.mongoUri = process.env.MONGODB_URI;

    await expect(connectDB()).rejects.toThrow('Atlas connection refused');
    connectSpy.mockRestore();
  });

  test('10. Booking creation works for authenticated customer', async () => {
    Service.findById.mockImplementationOnce(() =>
      createChainableQuery({
        _id: SERVICE_ID,
        name: 'Leak & Pipe Fitting Repair',
        price: 55,
        duration: 60,
        isAvailable: true,
        providerId: null,
        category: { name: 'Plumbing' },
      })
    );
    Booking.findOne.mockResolvedValueOnce(null);

    const createdBooking = {
      _id: BOOKING_ID,
      bookingCode: 'SSB-20261211-1001',
      customerId: CUSTOMER_ID,
      serviceId: SERVICE_ID,
      price: 55,
      status: 'Pending',
      appointmentDate: new Date('2026-12-20T00:00:00.000Z'),
      appointmentTime: '10:00',
    };
    Booking.create.mockResolvedValueOnce(createdBooking);
    Booking.findById.mockImplementationOnce(() => createChainableQuery(createdBooking));

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        serviceId: SERVICE_ID,
        problemDescription: 'Kitchen tap is dripping continuously.',
        appointmentDate: '2026-12-20',
        appointmentTime: '10:00',
        address: '221B Baker Street, Apartment 4',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.booking.price).toBe(55);
    expect(res.body.data.booking.status).toBe('Pending');
  });

  test('11. Unauthorized booking access is rejected', async () => {
    const unauthRes = await request(app).get('/api/bookings');
    expect(unauthRes.status).toBe(401);

    Booking.findById.mockImplementationOnce(() =>
      createChainableQuery({
        _id: BOOKING_ID,
        customerId: OTHER_CUSTOMER_ID,
        providerId: null,
        status: 'Pending',
      })
    );

    const forbiddenRes = await request(app)
      .get(`/api/bookings/${BOOKING_ID}`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(forbiddenRes.status).toBe(403);
    expect(forbiddenRes.body.success).toBe(false);
  });

  test('12. Invalid booking data returns HTTP 400', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        serviceId: 'invalid-id',
        problemDescription: 'Hi',
        appointmentDate: 'not-a-date',
        appointmentTime: '99:99',
        address: '12',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('13. Booking cancellation works for booking owner', async () => {
    const saveMock = jest.fn().mockResolvedValue(true);
    Booking.findById.mockResolvedValueOnce({
      _id: BOOKING_ID,
      bookingCode: 'SSB-20261211-1001',
      customerId: CUSTOMER_ID,
      status: 'Pending',
      statusHistory: [],
      save: saveMock,
    });

    const res = await request(app)
      .put(`/api/bookings/${BOOKING_ID}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ reason: 'Schedule changed' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(saveMock).toHaveBeenCalled();
    expect(res.body.data.booking.status).toBe('Cancelled');
  });

  test('14. Existing API functionality remains operational', async () => {
    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.success).toBe(true);

    const servicesRes = await request(app).get('/api/services');
    expect(servicesRes.status).toBe(200);
    expect(servicesRes.body.data.services.length).toBe(SAMPLE_DB_SERVICES.length);

    const assistantRes = await request(app).post('/api/ai/assistant').send({
      question: 'How can I cancel my booking?',
      userId: 'USER001',
    });
    expect(assistantRes.status).toBe(200);
    expect(assistantRes.body.answer).toMatch(/cancel/i);
  });
});

