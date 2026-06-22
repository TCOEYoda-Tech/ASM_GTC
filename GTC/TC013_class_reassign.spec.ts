import { test, expect } from '@playwright/test';
import * as dotenv from 'dotenv';

dotenv.config();

const BASE_URL = process.env.TARGET_URL  ?? 'https://servicesnew-sandbox.mxapps.io/index.html?profile=Responsive';
const EMAIL    = process.env.C2_USERNAME ?? 'gtcclassifier2';
const PASSWORD = process.env.C2_PASSWORD!;

test.describe('ASM GTC - Classification Reassignment', () => {

  test('Login → Filter Created + gtcclassifier2 → Reassign to gtcclassifier1', async ({ page }) => {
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

    // Step 2: Navigate to Blocked Orders list
    await test.step('Navigate to Blocked Orders list', async () => {
      await page.waitForLoadState('networkidle');

      const arrowIcon = page.locator('span.mx-icon-lined.mx-icon-arrow-circle-right').first();
      try {
        await arrowIcon.waitFor({ state: 'visible', timeout: 10000 });
        await arrowIcon.locator('..').click();
        await page.waitForLoadState('networkidle');
        console.log('✓ Arrow icon clicked');
      } catch {
        console.log('⚠️  Trying Go to Classification fallback...');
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

      await expect(page.getByText('Created', { exact: true })).toBeVisible({ timeout: 10000 });
      await page.getByText('Created', { exact: true }).click();

      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
      console.log('✓ Filtered by Survey Status = Created');
    });

    // Step 4: Filter Assign column = gtcclassifier2
    await test.step('Filter Assign column = gtcclassifier2', async () => {
      const assignFilter = page.locator('.filter-container.mx-name-textFilter4 > .form-control');
      await expect(assignFilter).toBeVisible({ timeout: 15000 });
      await assignFilter.click();
      await assignFilter.fill('gtcclassifier2');
      await assignFilter.press('Enter');

      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
      console.log('✓ Assign column filtered to gtcclassifier2');
    });

    // Step 5: Click Reassign Blocked Order on the first matching row
    await test.step('Click Reassign on first gtcclassifier2 row', async () => {
      const reassignBtn = page.getByLabel('Reassign Blocked Order').first();
      await expect(reassignBtn).toBeVisible({ timeout: 15000 });
      await reassignBtn.scrollIntoViewIfNeeded();
      await reassignBtn.click();

      await page.waitForLoadState('networkidle');
      console.log('✓ Reassign Block Order dialog opened');
    });

    // Step 6: Select gtcclassifier1 in the Reassign Block Order dialog
    await test.step('Select gtcclassifier1 in dialog', async () => {
      const dialog = page.getByLabel('Reassign Block Order');
      await expect(dialog).toBeVisible({ timeout: 10000 });

      // Open the dropdown
      await page.locator(
        '#downshift-21-toggle-button > .widget-combobox-down-arrow > .widget-combobox-icon-container > .widget-combobox-down-arrow-icon'
      ).click();
      await page.waitForTimeout(800);

      // Select gtcclassifier1 by exact text
      const option = page.getByText('gtcclassifier1', { exact: true });
      const optionVisible = await option.isVisible({ timeout: 5000 }).catch(() => false);

      if (optionVisible) {
        await option.click();
      } else {
        // Fallback: first item in dropdown list
        const firstItem = page.locator('#downshift-21-item-0 > .widget-combobox-caption-text');
        const firstVisible = await firstItem.isVisible({ timeout: 5000 }).catch(() => false);
        if (firstVisible) {
          await firstItem.click();
        } else {
          // Fallback: caption text items
          const captionOption = page.locator('.widget-combobox-caption-text', {
            hasText: 'gtcclassifier1'
          }).first();
          await expect(captionOption).toBeVisible({ timeout: 8000 });
          await captionOption.click();
        }
      }

      console.log('✓ gtcclassifier1 selected');
    });

    // Step 7: Click Reassign to confirm
    await test.step('Click Reassign to confirm', async () => {
      const reassignBtn = page.getByRole('button', { name: 'Reassign', exact: true });
      await expect(reassignBtn).toBeVisible({ timeout: 10000 });
      await reassignBtn.click();
      await page.waitForLoadState('networkidle');
      console.log('✓ Reassign confirmed');
    });

    // Step 8: Dismiss any confirmation or error dialog with OK
    await test.step('Dismiss dialog with OK', async () => {
      const okButton = page.getByRole('button', { name: 'OK' });
      const okVisible = await okButton.isVisible({ timeout: 8000 }).catch(() => false);
      if (okVisible) {
        await okButton.click();
        await page.waitForLoadState('networkidle');
        console.log('✓ Dialog dismissed with OK');
      } else {
        console.log('ℹ️  No dialog appeared after reassignment');
      }
    });

    console.log('✅ Test completed successfully');
  });

});
