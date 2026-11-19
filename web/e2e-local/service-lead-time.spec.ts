import { expect, test } from '@playwright/test';
import {
  getSeed,
  isoDate,
  loginAs,
  pageAs,
  resetAppointmentData,
  resetServiceTypes,
  serviceTypeByName,
} from './support';

test.describe('Configurable service lead time', () => {
  test.beforeEach(async () => {
    await resetServiceTypes();
    await resetAppointmentData();
  });

  test.afterEach(async () => {
    await resetServiceTypes();
    await resetAppointmentData();
  });

  test('church admin updates Wedding notice days and parishioner booking enforces it', async ({ page, browser }) => {
    const seed = await getSeed();

    // a) Church Admin updates Wedding minimum notice to 14 days
    await loginAs(page, 'church_admin');
    await page.goto(`/churches/${seed.churchId}/edit`);

    const weddingRow = page.locator('[data-service-name="Wedding"]');
    await expect(weddingRow).toBeVisible();
    await weddingRow.getByRole('button', { name: 'Edit Wedding' }).click();

    await page.locator('#service-min-advance-days-input').fill('14');
    await page.getByRole('button', { name: 'Save service' }).click();

    await expect(weddingRow.getByText('14 days notice')).toBeVisible();

    const updatedWedding = await serviceTypeByName(seed.churchId, 'Wedding');
    expect(updatedWedding?.min_advance_days).toBe(14);

    // b) Parishioner booking page enforces the 14-day minimum notice
    const parishionerPage = await pageAs(browser, 'parishioner');
    try {
      await parishionerPage.goto(`/churches/${seed.churchId}/book`);

      await parishionerPage.locator('#service_type').selectOption({ label: 'Wedding' });

      const dateInput = parishionerPage.locator('#appointment_date');
      await dateInput.fill(isoDate(10));

      const advanceError = parishionerPage.getByRole('alert').filter({ hasText: /at least 14 days in advance/i });
      await expect(advanceError).toBeVisible();
      await expect(dateInput).toHaveAttribute('aria-invalid', 'true');

      // Attempt to submit and confirm booking is blocked
      await parishionerPage.getByRole('button', { name: '10:00 AM' }).click();
      await parishionerPage.getByRole('button', { name: 'Submit Request' }).click();
      await expect(parishionerPage).toHaveURL(new RegExp(`/churches/${seed.churchId}/book`));

      // Selecting 15 days ahead clears the advance-booking warning
      await dateInput.fill(isoDate(15));
      await expect(advanceError).not.toBeVisible();
      await expect(dateInput).not.toHaveAttribute('aria-invalid', 'true');
    } finally {
      await parishionerPage.context().close();
    }
  });
});
