import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import matter from 'gray-matter';
import { projectSchema, hasBody } from '../../src/lib/projects';
import AxeBuilder from '@axe-core/playwright';
const details = readdirSync('src/content/projects').filter(f => f.endsWith('.md')).map(f => matter(readFileSync('src/content/projects/' + f, 'utf8'))).filter(e => { const p = projectSchema.parse(e.data); return p.published && p.detailEnabled && hasBody(e.content); }).map(e => '/projects/' + e.data.slug + '/');
for (const width of [320, 390, 1440]) {
  test(`public pages remain readable and accessible at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/projects/', ...details, '/404.html']) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(results.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([]);
    }
  });
}
test('navigation and anchors work without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4322/');
  await page.getByRole('navigation').getByRole('link', { name: 'Projects' }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  if (details.length) {
    await page.locator(`a[href="${details[0]}"]`).first().click();
    await expect(page).toHaveURL('http://127.0.0.1:4322' + details[0]);
    await page.getByRole('link', { name: 'All projects', exact: true }).click();
    await expect(page).toHaveURL(/\/projects\/$/);
  }
  await context.close();
});
test('keyboard skip link and shared spacing are usable', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  expect(await page.locator('.contact-links').evaluate(el => getComputedStyle(el).columnGap)).toBe('16px');
  expect(await page.locator('.contact-links .text-link').evaluate(el => getComputedStyle(el).columnGap)).toBe('4px');
});
