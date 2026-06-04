import { test, expect } from '@playwright/test';

test('can book an appointment and see a success message', async ({ page }) => {
  await page.goto('/');

  await page.fill('input[name="name"]', 'Test User');
  await page.fill('input[name="phone"]', '9515942071');

  const futureDate = new Date(Date.now() + 1000 * 60 * 60 * 25);
  const isoValue = futureDate.toISOString().slice(0, 16);
  await page.fill('input[name="appointmentTime"]', isoValue);

  await page.fill('textarea[name="notes"]', 'E2E test appointment');
  await page.click('button[type="submit"]');

  await expect(page.locator('text=Appointment confirmed for')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('text=Test User')).toBeVisible();
});
