import { expect, test } from '@playwright/test';

test('home atlas renders the hero, the core index, and the primary navigation', async ({ page }, testInfo) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Every molecule has an');
  await expect(page.getByRole('link', { name: 'Explore the Atlas' })).toBeVisible();
  if (testInfo.project.name === 'phone') {
    await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeVisible();
  } else {
    await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();
  }
  await expect(page.getByText('Institutional Monograph Series')).toBeVisible();
});

test('catalogue lists indexed compounds with the master register heading', async ({ page }) => {
  await page.goto('/catalogue');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Catalogue');
  await expect(page.getByPlaceholder('Search name, CAS, sequence, or code...')).toBeVisible();
});

test('compound monograph opens with its identity header', async ({ page }) => {
  await page.goto('/compounds/bpc-157');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByText('BPC-157').first()).toBeVisible();
});

test('institutional access page presents the verification flow', async ({ page }) => {
  await page.goto('/access');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Verification precedes');
  await expect(page.getByPlaceholder('e.g. Zurich Molecular Systems Institute')).toBeVisible();
});

test('governance console asks for an administrator passcode', async ({ page }) => {
  await page.goto('/admin');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Eligibility gates');
  await expect(page.locator('#admin-passcode')).toBeVisible();
});

test('phone header fits 390px without horizontal overflow', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'phone', 'phone project only');
  await page.goto('/');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
