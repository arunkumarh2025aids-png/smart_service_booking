import { randomUUID } from 'node:crypto';

export const TEST_PASSWORD = 'E2E-Test-Password-123!';

export const uniqueEmail = (role) =>
  `${role}-${randomUUID()}@example.test`;

export const dateInDays = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const registerTestUser = async (
  request,
  { role = 'customer', name = 'E2E Test User' } = {}
) => {
  const email = uniqueEmail(role);
  const response = await request.post('/api/auth/register', {
    data: {
      name,
      email,
      password: TEST_PASSWORD,
      role,
      specialization: role === 'provider' ? 'Plumbing' : '',
    },
  });

  if (!response.ok()) {
    throw new Error(
      `Could not register E2E ${role}: ${response.status()} ${await response.text()}`
    );
  }

  const { data } = await response.json();
  return { ...data, email, password: TEST_PASSWORD };
};

export const createProviderBooking = async (request) => {
  const provider = await registerTestUser(request, {
    role: 'provider',
    name: 'E2E Service Provider',
  });
  const customer = await registerTestUser(request, {
    role: 'customer',
    name: 'E2E Customer',
  });

  const categoriesResponse = await request.get('/api/categories');
  if (!categoriesResponse.ok()) {
    throw new Error(`Could not load categories: ${categoriesResponse.status()}`);
  }
  const categories = (await categoriesResponse.json()).data.categories;
  const plumbing = categories.find((category) => category.name === 'Plumbing');
  if (!plumbing) {
    throw new Error('The seeded Plumbing category is missing.');
  }

  const serviceName = `E2E Plumbing Service ${randomUUID()}`;
  const serviceResponse = await request.post('/api/services', {
    headers: { Authorization: `Bearer ${provider.token}` },
    data: {
      name: serviceName,
      description: 'Temporary service for the browser test.',
      category: plumbing._id,
      price: 45,
      duration: 60,
      isAvailable: true,
    },
  });
  if (!serviceResponse.ok()) {
    throw new Error(
      `Could not create E2E service: ${serviceResponse.status()} ${await serviceResponse.text()}`
    );
  }
  const service = (await serviceResponse.json()).data.service;

  const bookingResponse = await request.post('/api/bookings', {
    headers: { Authorization: `Bearer ${customer.token}` },
    data: {
      serviceId: service._id,
      problemDescription: 'E2E booking for a leaking kitchen tap.',
      appointmentDate: dateInDays(2),
      appointmentTime: '13:30',
      address: '123 Test Street',
    },
  });
  if (!bookingResponse.ok()) {
    throw new Error(
      `Could not create E2E booking: ${bookingResponse.status()} ${await bookingResponse.text()}`
    );
  }

  return {
    booking: (await bookingResponse.json()).data.booking,
    provider,
    serviceName,
  };
};
