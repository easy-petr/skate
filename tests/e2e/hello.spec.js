import { expect, test } from '@playwright/test';

test('renders APO SK8 start state and mobile-safe layout', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'APO SK8' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Jedu!' })).toBeVisible();
  await expect(page.getByTestId('three-scene')).toBeVisible();
  await expect(page.getByTestId('score')).toHaveText('0');
  await expect(page.getByTestId('sticker-count')).toHaveText('0');
  await expect(page.getByTestId('next-instruction')).toContainText('Jedu');

  const hasNoHorizontalScroll = await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
  expect(hasNoHorizontalScroll).toBe(true);
});

test('completes the APO SK8 core loop with keyboard actions', async ({ page }) => {
  await page.goto('/');

  await page.keyboard.press('Enter');
  await expect(page.getByTestId('last-action')).toHaveText('startRun');
  await expect(page.getByTestId('next-instruction')).toContainText('Podrz skok');

  await page.keyboard.down('Space');
  await expect(page.getByTestId('last-action')).toHaveText('chargeJump');
  await page.keyboard.up('Space');
  await expect(page.getByTestId('last-action')).toHaveText('releaseJump');
  await page.keyboard.press('KeyT');
  await expect(page.getByTestId('last-action')).toHaveText('performTrick');
  await page.keyboard.press('KeyL');

  await expect(page.getByTestId('last-action')).toHaveText('land');
  await expect(page.getByTestId('score')).toHaveText('250');
  await expect(page.getByTestId('sticker-count')).toHaveText('1');
  await expect(page.getByTestId('reward-text')).toHaveText('Nová samolepka v albu!');
});

test('shows soft try-again copy for early land without reward', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Jedu!' }).click();
  await page.getByRole('button', { name: 'Dopad' }).click();

  await expect(page.getByTestId('soft-fail')).toHaveText('Skoro! Zkus trik dokončit ve vzduchu.');
  await expect(page.getByTestId('score')).toHaveText('0');
  await expect(page.getByTestId('sticker-count')).toHaveText('0');
  await expect(page.getByTestId('reward-text')).toHaveText('');
});

test('completes the same loop with visible touch controls and does not duplicate first sticker', async ({
  page,
}) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Jedu!' }).click();
  await page.getByRole('button', { name: 'Podrz skok' }).click();
  await page.getByRole('button', { name: 'Pust skok' }).click();
  await page.getByRole('button', { name: 'Trik' }).click();
  await page.getByRole('button', { name: 'Dopad' }).click();

  await expect(page.getByTestId('score')).toHaveText('250');
  await expect(page.getByTestId('sticker-count')).toHaveText('1');
  await expect(page.getByTestId('reward-text')).toHaveText('Nová samolepka v albu!');

  await page.getByRole('button', { name: 'Dopad' }).click();

  await expect(page.getByTestId('score')).toHaveText('250');
  await expect(page.getByTestId('sticker-count')).toHaveText('1');
  await expect(page.getByTestId('reward-text')).toHaveText('');
});

test('uses pointer swipe threshold for performTrick gestures', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Jedu!' }).click();
  const scene = page.getByTestId('three-scene');
  const box = await scene.boundingBox();
  expect(box).not.toBeNull();

  const startX = box.x + box.width / 2;
  const startY = box.y + box.height / 2;
  await scene.dispatchEvent('pointerdown', {
    bubbles: true,
    pointerId: 1,
    clientX: startX,
    clientY: startY,
  });
  await scene.dispatchEvent('pointerup', {
    bubbles: true,
    pointerId: 1,
    clientX: startX + 10,
    clientY: startY,
  });
  await expect(page.getByTestId('last-action')).toHaveText('startRun');
  await expect(page.getByTestId('score')).toHaveText('0');

  await page.getByRole('button', { name: 'Jedu!' }).click();
  await page.getByRole('button', { name: 'Podrz skok' }).click();
  await page.getByRole('button', { name: 'Pust skok' }).click();
  await scene.dispatchEvent('pointerdown', {
    bubbles: true,
    pointerId: 2,
    clientX: startX,
    clientY: startY,
  });
  await scene.dispatchEvent('pointerup', {
    bubbles: true,
    pointerId: 2,
    clientX: startX + 20,
    clientY: startY,
  });

  await expect(page.getByTestId('last-action')).toHaveText('performTrick');
});

test('supports semantic keyboard activation of visible action buttons', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Jedu!' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByTestId('last-action')).toHaveText('startRun');

  await page.getByRole('button', { name: 'Trik' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByTestId('last-action')).toHaveText('performTrick');
  await expect(page.getByTestId('score')).toHaveText('0');
});
