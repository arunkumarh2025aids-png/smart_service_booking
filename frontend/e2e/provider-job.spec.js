import { test, expect } from '@playwright/test';
import { createProviderBooking, TEST_PASSWORD } from './helpers.js';

test('provider completes an assigned job and the status persists', async ({
  page,
  request,
}) => {
  const { booking, provider, serviceName } =
    await createProviderBooking(request);

  await page.goto('/provider/jobs');
  await expect(page).toHaveURL(/\/login$/);

  await page.locator('input[type="email"]').fill(provider.email);
  await page.locator('input[type="password"]').fill(TEST_PASSWORD);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page).toHaveURL(/\/provider\/jobs$/);

  await expect(page.getByRole('heading', { name: serviceName })).toBeVisible();
  await page.getByRole('button', { name: 'Start Work' }).click();
  await page.getByRole('button', { name: 'Mark Completed' }).click();

  await page.getByRole('link', { name: 'Completed Jobs' }).click();
  await expect(page.getByRole('heading', { name: serviceName })).toBeVisible();

  const response = await request.get('/api/bookings/my?status=Completed', {
    headers: { Authorization: `Bearer ${provider.token}` },
  });
  expect(response.ok()).toBeTruthy();
  const bookings = (await response.json()).data.bookings;
  const savedBooking = bookings.find((item) => item._id === booking._id);
  expect(savedBooking?.status).toBe('Completed');
});
