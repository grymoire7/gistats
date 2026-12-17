const { test, expect } = require('@playwright/test');
const { fillEntry } = require('./helpers');

// The target phone (Pixel 8a) is 412px wide; a short viewport puts the entry list
// below the fold even with a single entry, so tapping Edit/Copy starts scrolled down.
test.use({ viewport: { width: 412, height: 500 } });

const formWrap = (page) => page.locator('#entry-form-wrap');

// Make sure at least one entry exists, then scroll down to its row.
async function scrollToFirstEntry(page) {
  await page.goto('/');
  await fillEntry(page);
  await page.locator('#entry-form button[type=submit]').click();
  await expect(page.locator('#flash-msg')).toHaveText('Saved!');

  const firstRow = page.locator('tr[id^="entry-"]').first();
  await firstRow.scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  return firstRow;
}

async function openEdit(page) {
  const row = await scrollToFirstEntry(page);
  await row.locator('[hx-get$="/edit"]').click();
  await expect(formWrap(page).locator('h2')).toHaveText('Edit Entry');
}

const background = (page) =>
  formWrap(page).evaluate((el) => getComputedStyle(el).backgroundColor);

test('tapping Edit scrolls back to the top', async ({ page }) => {
  await openEdit(page);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('the Entry form looks different in Edit mode', async ({ page }) => {
  await page.goto('/');
  const newModeBackground = await background(page);

  await openEdit(page);
  await expect(formWrap(page)).toHaveClass(/\bediting\b/);
  expect(await background(page)).not.toBe(newModeBackground);
});

test('tapping Copy scrolls to the top but stays in New mode', async ({ page }) => {
  const row = await scrollToFirstEntry(page);
  await row.locator('[hx-get$="/copy"]').click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(formWrap(page).locator('h2')).toHaveText('New Entry');
  await expect(formWrap(page)).not.toHaveClass(/\bediting\b/);
});

test('Edit mode survives a validation error', async ({ page }) => {
  await openEdit(page);
  await page.evaluate(() => { document.getElementById('stool-type-input').value = ''; });
  await page.locator('#entry-form button[type=submit]').click();
  await expect(formWrap(page)).toContainText('Please select a stool type.');
  await expect(formWrap(page)).toHaveClass(/\bediting\b/);
});

test('Cancel leaves Edit mode', async ({ page }) => {
  await openEdit(page);
  await formWrap(page).getByRole('button', { name: 'Cancel' }).click();
  await expect(formWrap(page).locator('h2')).toHaveText('New Entry');
  await expect(formWrap(page)).not.toHaveClass(/\bediting\b/);
});

test('a successful Save leaves Edit mode', async ({ page }) => {
  await openEdit(page);
  await page.locator('#entry-form button[type=submit]').click();
  await expect(page.locator('#flash-msg')).toHaveText('Updated!');
  await expect(formWrap(page).locator('h2')).toHaveText('New Entry');
  await expect(formWrap(page)).not.toHaveClass(/\bediting\b/);
});
