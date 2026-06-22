import { test, expect } from '@playwright/test';
import * as dotenv from 'dotenv';

dotenv.config();

const BASE_URL = process.env.TARGET_URL  ?? 'https://servicesnew-sandbox.mxapps.io/index.html?profile=Responsive';
const EMAIL    = process.env.C2_USERNAME ?? 'gtcclassifier2';
const PASSWORD = process.env.C2_PASSWORD!;

test.describe('ASM GTC - Classification Assignment', () => {

  test('Login → Filter Created → Next Page → Assign Blocked Order To you', async ({ page }) => {
    test.setTimeout(180000);

    if (!PASSWORD) throw new Error('C2_PASSWORD is not set in the .env file');

    console.log(`Logging in as: ${EMAIL} / ${'*'.repeat(PASSWORD.length)}`);

    // Step 1: Login
    await test.step('Login', async () => {
      await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
      await page.waitForLoadState('networkidle');

      await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible({ timeout: 15000 });

      await page.locator('input[type="text"]').fill(EMAIL);
      await page.locator('input[type="password"]').fill(PASSWORD);
      await page.getByRole('button', { name: 'Log in' }).click();

      await page.waitForLoadState('networkidle');
      console.log('✓ Logged in');
    });

    // Step 2: Navigate to Blocked Orders list via the circle-arrow icon on the Classification tile
    await test.step('Navigate to Blocked Orders list', async () => {
      await page.waitForLoadState('networkidle');

      const arrowIcon = page.locator('span.mx-icon-lined.mx-icon-arrow-circle-right').first();

      try {
        await arrowIcon.waitFor({ state: 'visible', timeout: 10000 });
        await arrowIcon.locator('..').click();
        await page.waitForLoadState('networkidle');
        console.log('✓ Arrow icon clicked');
      } catch {
        console.log('⚠️  Arrow icon not found, trying Go to Classification...');
        await page.getByText('Go to Classification').click({ force: true });
        await page.waitForLoadState('networkidle');
      }

      await page.waitForTimeout(2000);
      console.log('✓ Blocked Orders list opened');
    });

    // Step 3: Filter Survey Status = Created
    await test.step('Filter Survey Status = Created', async () => {
      const surveyStatusTextbox = page
        .getByRole('columnheader', { name: 'sort Survey Status' })
        .getByRole('textbox');
      await expect(surveyStatusTextbox).toBeVisible({ timeout: 20000 });
      await surveyStatusTextbox.click();

      const createdOption = page.getByLabel('All Blocked Orders').getByText('Created');
      await expect(createdOption).toBeVisible({ timeout: 10000 });
      await createdOption.click();

      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
      console.log('✓ Filtered by Survey Status = Created');
    });

    // Steps 4-5: Page forward until finding a row whose "Assigned To" cell is blank, then click assign
    await test.step('Find row with blank Assigned To and click assign', async () => {
      let found = false;
      let pageNum = 1;
      const MAX_PAGES = 100;

      while (!found && pageNum <= MAX_PAGES) {
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(500);

        const assignBtns = page.getByLabel('Assign Blocked Order To you');
        const count = await assignBtns.count();
        console.log(`Page ${pageNum}: ${count} assign button(s) visible`);

        for (let i = 0; i < count; i++) {
          const btn = assignBtns.nth(i);

          // Run in-browser JS: walk up to the row, get cells, check if the 9th cell (index 8 = Assigned To) is blank
          const assignedToIsBlank = await btn.evaluate((el) => {
            let ancestor: Element | null = el;
            while (ancestor && !ancestor.matches('[role="row"], .mx-listview-item, tr')) {
              ancestor = ancestor.parentElement;
            }
            if (!ancestor) return false;
            const cells = ancestor.querySelectorAll(
              '[role="gridcell"], [role="cell"], td, .td-custom-content'
            );
            if (cells.length < 9) return false;
            return (cells[8].textContent ?? '').trim() === '';
          }).catch(() => false);

          if (assignedToIsBlank) {
            console.log(`✓ Found unassigned row on page ${pageNum}, row index ${i + 1}`);
            await btn.click();
            found = true;
            break;
          }
        }

        if (!found) {
          const nextBtn = page.getByRole('button', { name: 'Go to next page' });
          const canNext = await nextBtn.isEnabled({ timeout: 3000 }).catch(() => false);
          if (!canNext) {
            console.log('⚠️  No more pages — no unassigned row found');
            break;
          }
          await nextBtn.click();
          pageNum++;
          await page.waitForTimeout(800);
          console.log(`→ Moving to page ${pageNum}...`);
        }
      }

      if (!found) throw new Error('No row with a blank Assigned To column found across all pages');
      await page.waitForLoadState('networkidle');
      console.log('✓ Assign Blocked Order To you clicked');
    });

    // Step 6: Dismiss any confirmation or error dialog with OK
    await test.step('Dismiss dialog with OK', async () => {
      const okButton = page.getByRole('button', { name: 'OK' });
      const okVisible = await okButton.isVisible({ timeout: 8000 }).catch(() => false);
      if (okVisible) {
        await okButton.click();
        await page.waitForLoadState('networkidle');
        console.log('✓ Dialog dismissed with OK');
      } else {
        console.log('ℹ️  No dialog appeared after assignment');
      }
    });

    console.log('✅ Test completed successfully');
  });

});
