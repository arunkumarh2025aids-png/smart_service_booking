import { test, expect } from '@playwright/test';
import { dateInDays, TEST_PASSWORD, uniqueEmail } from './helpers.js';

test('customer registration and booking persist through the frontend', async ({
  page,
  request,
}) => {
  const email = uniqueEmail('customer');
  const name = 'E2E Booking Customer';

  await page.goto('/login');
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill('Wrong-password-123!');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page.getByText('Invalid email or password.')).toBeVisible();

  await page.getByRole('link', { name: 'Create one' }).click();
  await page.getByPlaceholder('Alex Morgan').fill(name);
  await page.getByPlaceholder('alex@example.com').fill(email);
  await page.locator('input[type="password"]').fill(TEST_PASSWORD);
  await page.getByRole('button', { name: 'Create Account' }).click();
  await expect(page).toHaveURL(/\/customer$/);

  const serviceResponse = await request.get(
    '/api/services?available=true&limit=100'
  );
  expect(serviceResponse.ok()).toBeTruthy();
  const services = (await serviceResponse.json()).data.services;
  const service = services.find(
    (availableService) =>
      availableService.name === 'Leak & Pipe Fitting Repair'
  );
  expect(service).toBeTruthy();

  await page.goto('/customer/book');
  const serviceSelect = page.locator('select').first();
  await expect(serviceSelect).toContainText(service.name);
  await serviceSelect.selectOption(service._id);
  await page.locator('textarea').fill('The kitchen tap is leaking.');
  await page
    .getByPlaceholder('Street, apartment/suite, landmark')
    .fill('123 E2E Test Street');
  await page.locator('input[type="date"]').fill(dateInDays(2));
  await page.getByRole('button', { name: 'Review Booking' }).click();
  await expect(
    page.getByRole('heading', { name: 'Review & Confirm Your Booking' })
  ).toBeVisible();
  await page.getByRole('button', { name: 'Confirm Booking' }).click();

  await expect(page).toHaveURL(/\/customer\/bookings\/[a-f0-9]{24}$/);
  await expect(
    page.getByRole('heading', { name: service.name })
  ).toBeVisible();
  await expect(page.getByText('The kitchen tap is leaking.')).toBeVisible();

  const token = await page.evaluate(() => localStorage.getItem('ssb_token'));
  const bookingsResponse = await request.get('/api/bookings/my', {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(bookingsResponse.ok()).toBeTruthy();
  const bookings = (await bookingsResponse.json()).data.bookings;
  expect(
    bookings.some(
      (booking) =>
        booking.serviceId._id === service._id &&
        booking.problemDescription === 'The kitchen tap is leaking.'
    )
  ).toBeTruthy();
});
