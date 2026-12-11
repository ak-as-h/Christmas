import { expect, test } from '@playwright/test';

const CHAPTER_IDS = [
  'chapter-globe',
  'chapter-village',
  'chapter-advent',
  'chapter-workshop',
  'chapter-letter',
  'chapter-sleigh',
  'chapter-tree',
  'chapter-finale',
];

for (const reducedMotion of ['no-preference', 'reduce']) {
  test.describe(`Midnight at the North Pole (reducedMotion: ${reducedMotion})`, () => {
    test.use({ reducedMotion });

    test('loads, scrolls all 8 chapters, opens advent door, sends letter, lights tree with zero console errors', async ({
      page,
    }) => {
      const consoleErrors = [];
      const pageErrors = [];

      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      });
      page.on('pageerror', (err) => {
        pageErrors.push(err.message);
      });

      await page.goto('/', { waitUntil: 'networkidle' });

      // Wait for preloader to exit
      await expect(page.getByRole('status', { name: 'LIGHTING THE CANDLES' })).toBeHidden({
        timeout: 15_000,
      });

      await expect(page.getByRole('heading', { level: 1 })).toContainText('The longest');

      // Scroll through all 8 chapters and verify each mounts cleanly
      for (const id of CHAPTER_IDS) {
        await page.evaluate((targetId) => {
          const el = document.getElementById(targetId);
          if (el) el.scrollIntoView({ behavior: 'instant' });
        }, id);
        await expect(page.locator(`#${id}`)).toBeVisible();
      }

      // Chapter III: Open Day 1 (always unlocked in December or preview mode)
      await page.evaluate(() => {
        document.getElementById('chapter-advent')?.scrollIntoView({ behavior: 'instant' });
      });
      const dayOne = page.getByRole('button', { name: /^Day 1,/ });
      await dayOne.click();
      await expect(dayOne).toHaveAttribute('aria-expanded', 'true');

      // Chapter V: Send a letter
      await page.evaluate(() => {
        document.getElementById('chapter-letter')?.scrollIntoView({ behavior: 'instant' });
      });
      await page.getByLabel('Letter to Santa').fill('Keep the porch lantern lit.');
      await page.getByLabel('Signed').fill('Alpha');
      await page.getByRole('button', { name: 'Seal & Send' }).click();
      await expect(page.getByText("Received. Filed under 'Nice'.")).toBeVisible({
        timeout: 10_000,
      });

      // Chapter VII: Click "Light the tree"
      await page.evaluate(() => {
        document.getElementById('chapter-tree')?.scrollIntoView({ behavior: 'instant' });
      });
      await page.getByRole('button', { name: 'Light the tree' }).click();
      await expect(page.getByRole('heading', { name: 'Decorate it.' })).toBeVisible();

      expect(consoleErrors).toEqual([]);
      expect(pageErrors).toEqual([]);
    });
  });
}
