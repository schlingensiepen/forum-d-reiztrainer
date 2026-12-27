import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('shows the app widget cloned from its template', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Forum-D-Reiztrainer');
  await expect(page.locator('frd-app main')).toContainText('in Vorbereitung');
});

test('has no accessibility violations', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('frd-app main')).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('starts offline after the first visit', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Offline mode for service workers is only reliable here');
  await page.goto('./');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('frd-app main')).toContainText('in Vorbereitung');
});
