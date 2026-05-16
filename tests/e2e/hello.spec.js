import { expect, test } from '@playwright/test';

test('renders responsive hello world prototype and accepts controls', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Hello Skate World' })).toBeVisible();
  await expect(page.getByTestId('three-scene')).toBeVisible();
  await expect(page.getByTestId('score')).toHaveText('0');

  await page.keyboard.press('Space');
  await expect(page.getByTestId('last-action')).toHaveText('push');
  await expect(page.getByTestId('score')).toHaveText('10');

  await page.getByRole('button', { name: 'Trick' }).click();
  await expect(page.getByTestId('last-action')).toHaveText('trick');
  await expect(page.getByTestId('score')).toHaveText('160');
});
