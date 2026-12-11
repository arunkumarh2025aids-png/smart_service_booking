import { test, expect } from '@playwright/test';

test('service catalog loads backend options and filters by category', async ({
  page,
  request,
}) => {
  const response = await request.get('/api/services?available=true&limit=100');
  expect(response.ok()).toBeTruthy();

  const { data } = await response.json();
  expect(data.services.length).toBeGreaterThan(10);

  await page.goto('/services');
  await expect(
    page.getByRole('heading', { name: 'Service Catalog' })
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Full Home Deep Cleaning' })
  ).toBeVisible();

  await page.locator('select').selectOption({ label: 'Plumbing' });
  await expect(
    page.getByRole('heading', { name: 'Leak & Pipe Fitting Repair' })
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'AC Installation & Mounting' })
  ).toHaveCount(0);

  await page.goto('/customer/bookings');
  await expect(page).toHaveURL(/\/login$/);
});
