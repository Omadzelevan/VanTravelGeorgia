import { test, expect } from '@playwright/test';
import { destinations } from '../src/data/destinations.js';

test('destination photos load and YouTube waits for playback', async ({ page }) => {
  await page.route('https://**', route => route.abort());
  await page.goto('/?lang=ka');
  await expect(page.locator('.tour-card')).toHaveCount(5);
  await page.locator('.films').scrollIntoViewIfNeeded();
  await page.locator('.films').screenshot({ path: 'test-results/films.jpg' });
  for (const place of destinations) {
    await page.locator('.film-list').getByRole('button', { name: place.ge }).click();
    await expect(page.locator('.film-cover img')).toHaveAttribute('src', place.gallery[0]);
    await expect(page.locator('.film > a')).toHaveAttribute('href', place.videoUrl);
  }
  await expect(page.locator('.film iframe')).toHaveCount(0);
  await page.locator('.film-cover').click();
  await expect(page.locator('.film iframe')).toHaveAttribute('src', /youtube-nocookie.com\/embed\/LqCfRNuVpYQ/);
  await page.setViewportSize({width: 390, height: 844});
  await page.locator('.film-list button').first().click();
  await expect(page.locator('.film iframe')).toHaveCount(0);
  await page.locator('.films').screenshot({ path: 'test-results/films-mobile.jpg' });
  for (const [index, place] of destinations.entries()) {
    await page.goto('/tour/' + (index + 1) + '?lang=ka');
    await expect(page.locator('.film > a')).toHaveAttribute('href', place.videoUrl);
    await expect(page.locator('.hero-thumb')).toHaveCount(3);
    await expect.poll(() => page.locator(".hero-thumb img").evaluateAll(images =>
      images.filter(img => img.naturalWidth && img.src.includes("/images/places/")).length)).toBe(3);
    await page.locator('.hero-gallery-nav').last().click();
    await expect(page.locator('.tour-detail-hero-slide.active')).toHaveAttribute('src', place.gallery[1]);
    await expect.poll(() => page.locator('.tour-detail-hero-slide').evaluateAll(images =>
      images.filter(img => img.naturalWidth && img.src.includes('/images/places/')).length)).toBe(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  }
});
