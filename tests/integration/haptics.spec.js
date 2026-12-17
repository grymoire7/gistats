const { test, expect } = require('@playwright/test');
const { fillEntry } = require('./helpers');

// Desktop Chromium can't buzz, so record what the page asks navigator.vibrate for.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.__vibrations = [];
    navigator.vibrate = (pattern) => { window.__vibrations.push(pattern); return true; };
  });
  await page.goto('/');
});

const vibrations = (page) => page.evaluate(() => window.__vibrations);

test('tapping Urgency gives a haptic tick', async ({ page }) => {
  await page.locator('#urgency-btn').click();
  expect(await vibrations(page)).toHaveLength(1);
});

test('tapping the timer button gives a haptic tick', async ({ page }) => {
  await page.locator('#timer-btn').click();
  expect(await vibrations(page)).toHaveLength(1);
  await page.locator('#timer-btn').click(); // stop it again so later specs start clean
});

test('tapping Save gives a haptic tick, including on the form htmx swaps in', async ({ page }) => {
  await fillEntry(page);
  await page.locator('#entry-form button[type=submit]').click();
  await expect(page.locator('#flash-msg')).toHaveText('Saved!');
  expect(await vibrations(page)).toHaveLength(1);

  await page.locator('#urgency-btn').click(); // button inside the swapped-in form
  expect(await vibrations(page)).toHaveLength(2);
});

test('tapping Reset gives a haptic tick', async ({ page }) => {
  await page.getByRole('button', { name: 'Reset' }).click();
  expect(await vibrations(page)).toHaveLength(1);
});

test('tapping Cancel in Edit mode gives a haptic tick', async ({ page }) => {
  await fillEntry(page);
  await page.locator('#entry-form button[type=submit]').click();
  await expect(page.locator('#flash-msg')).toHaveText('Saved!');
  await page.locator('[hx-get$="/edit"]').first().click();
  const cancel = page.locator('#entry-form-wrap').getByRole('button', { name: 'Cancel' });
  await page.evaluate(() => { window.__vibrations = []; });
  await cancel.click();
  expect(await vibrations(page)).toHaveLength(1);
});

test('buttons outside the entry form action row stay silent', async ({ page }) => {
  await page.locator('#nav-toggle').click();
  expect(await vibrations(page)).toEqual([]);
});
