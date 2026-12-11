# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: smoke.spec.js >> Midnight at the North Pole (reducedMotion: no-preference) >> loads, scrolls all 8 chapters, opens advent door, sends letter, lights tree with zero console errors
- Location: tests\smoke.spec.js:18:5

# Error details

```
Error: expect(locator).toBeHidden() failed

Locator:  getByRole('status', { name: 'LIGHTING THE CANDLES' })
Expected: hidden
Received: visible
Timeout:  15000ms

Call log:
  - Expect "toBeHidden" getByRole('status', { name: 'LIGHTING THE CANDLES' }) with timeout 15000ms
  - waiting for getByRole('status', { name: 'LIGHTING THE CANDLES' })
    27 × locator resolved to <div role="status" aria-live="polite" class="_overlay_26sa9_1" aria-label="LIGHTING THE CANDLES">…</div>
       - unexpected value "visible"

```

```yaml
- status "LIGHTING THE CANDLES": LIGHTING THE CANDLES 100
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | 
  3  | const CHAPTER_IDS = [
  4  |   'chapter-globe',
  5  |   'chapter-village',
  6  |   'chapter-advent',
  7  |   'chapter-workshop',
  8  |   'chapter-letter',
  9  |   'chapter-sleigh',
  10 |   'chapter-tree',
  11 |   'chapter-finale',
  12 | ];
  13 | 
  14 | for (const reducedMotion of ['no-preference', 'reduce']) {
  15 |   test.describe(`Midnight at the North Pole (reducedMotion: ${reducedMotion})`, () => {
  16 |     test.use({ reducedMotion });
  17 | 
  18 |     test('loads, scrolls all 8 chapters, opens advent door, sends letter, lights tree with zero console errors', async ({
  19 |       page,
  20 |     }) => {
  21 |       const consoleErrors = [];
  22 |       const pageErrors = [];
  23 | 
  24 |       page.on('console', (msg) => {
  25 |         if (msg.type() === 'error') {
  26 |           consoleErrors.push(msg.text());
  27 |         }
  28 |       });
  29 |       page.on('pageerror', (err) => {
  30 |         pageErrors.push(err.message);
  31 |       });
  32 | 
  33 |       await page.goto('/', { waitUntil: 'networkidle' });
  34 | 
  35 |       // Wait for preloader to exit
> 36 |       await expect(page.getByRole('status', { name: 'LIGHTING THE CANDLES' })).toBeHidden({
     |                                                                                ^ Error: expect(locator).toBeHidden() failed
  37 |         timeout: 15_000,
  38 |       });
  39 | 
  40 |       await expect(page.getByRole('heading', { level: 1 })).toContainText('The longest');
  41 | 
  42 |       // Scroll through all 8 chapters and verify each mounts cleanly
  43 |       for (const id of CHAPTER_IDS) {
  44 |         await page.evaluate((targetId) => {
  45 |           const el = document.getElementById(targetId);
  46 |           if (el) el.scrollIntoView({ behavior: 'instant' });
  47 |         }, id);
  48 |         await expect(page.locator(`#${id}`)).toBeVisible();
  49 |       }
  50 | 
  51 |       // Chapter III: Open Day 1 (always unlocked in December or preview mode)
  52 |       await page.evaluate(() => {
  53 |         document.getElementById('chapter-advent')?.scrollIntoView({ behavior: 'instant' });
  54 |       });
  55 |       const dayOne = page.getByRole('button', { name: /^Day 1,/ });
  56 |       await dayOne.click();
  57 |       await expect(dayOne).toHaveAttribute('aria-expanded', 'true');
  58 | 
  59 |       // Chapter V: Send a letter
  60 |       await page.evaluate(() => {
  61 |         document.getElementById('chapter-letter')?.scrollIntoView({ behavior: 'instant' });
  62 |       });
  63 |       await page.getByLabel('Letter to Santa').fill('Keep the porch lantern lit.');
  64 |       await page.getByLabel('Signed').fill('Alpha');
  65 |       await page.getByRole('button', { name: 'Seal & Send' }).click();
  66 |       await expect(page.getByText("Received. Filed under 'Nice'.")).toBeVisible({
  67 |         timeout: 10_000,
  68 |       });
  69 | 
  70 |       // Chapter VII: Click "Light the tree"
  71 |       await page.evaluate(() => {
  72 |         document.getElementById('chapter-tree')?.scrollIntoView({ behavior: 'instant' });
  73 |       });
  74 |       await page.getByRole('button', { name: 'Light the tree' }).click();
  75 |       await expect(page.getByRole('heading', { name: 'Decorate it.' })).toBeVisible();
  76 | 
  77 |       expect(consoleErrors).toEqual([]);
  78 |       expect(pageErrors).toEqual([]);
  79 |     });
  80 |   });
  81 | }
  82 | 
```