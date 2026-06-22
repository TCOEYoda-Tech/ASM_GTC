import { test, expect } from '@playwright/test';
import * as dotenv from 'dotenv';

dotenv.config();

const BASE_URL = process.env.TARGET_URL    ?? 'https://servicesnew-sandbox.mxapps.io/index.html?profile=Responsive';
const EMAIL    = process.env.MENDIX_USERNAME ?? 'bizadmin';
const PASSWORD = process.env.MENDIX_PASSWORD!;

// Helper functions
async function safeAction(actionName: string, action: () => Promise<void>) {
  try {
    console.log(`Performing action: ${actionName}`);
    await action();
  } catch (error) {
    console.error(`Failed to perform action: ${actionName}`, error);
    throw error;
  }
}

async function highlight(element: any) {
  await element.evaluate(async (el: HTMLElement) => {
    const originalStyle = el.getAttribute('style');
    el.setAttribute('style', `${originalStyle}; border: 2px solid red; background-color: yellow;`);
    await new Promise(resolve => setTimeout(resolve, 500));
    el.setAttribute('style', originalStyle);
  });
}

test.describe('ASM GTC - Opportunity Type', () => {

  test('Login → Opportunity Type → Delete Record', async ({ page }) => {
    test.setTimeout(180000);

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
      await expect(page.getByText('Global Trade Compliance')).toBeVisible({ timeout: 20000 });
      console.log('✓ Logged in');
    });

    // Step 1.5: Click arrow icon next to Classification tile
    await test.step('Click on arrow icon', async () => {
      const arrowIcon = page.locator('span.mx-icon-lined.mx-icon-arrow-circle-right').first();

      try {
        await arrowIcon.waitFor({ state: 'visible', timeout: 10000 });
        await arrowIcon.locator('..').click();
        await page.waitForTimeout(1500);
        console.log('✓ Arrow icon clicked');
      } catch (error) {
        console.log('⚠️  Arrow icon not found, trying alternative method...');
        try {
          await arrowIcon.click();
          await page.waitForTimeout(1500);
          console.log('✓ Arrow icon clicked (direct)');
        } catch {
          console.log('⚠️  Could not click arrow icon, continuing...');
        }
      }
    });

    // Step 2: Open Setting menu
    await test.step('Open Setting menu', async () => {
      await expect(page.getByText('Setting', { exact: true })).toBeVisible({ timeout: 15000 });
      await page.getByText('Setting', { exact: true }).click();
      await page.waitForLoadState('networkidle');
      console.log('✓ Setting menu opened');
    });

    // Step 3: Click Master Data
    await test.step('Click Master Data', async () => {
      // First try the exact selector
      let masterDataLink = page.locator('a.mx-name-navigationTree3-3-0.active').first();
      let count = await masterDataLink.count();
      console.log(`Found ${count} elements with exact selector`);
      
      if (count === 0) {
        // Try without the "active" class
        console.log('Trying selector without active class...');
        masterDataLink = page.locator('a.mx-name-navigationTree3-3-0').first();
        count = await masterDataLink.count();
        console.log(`Found ${count} elements without active class`);
      }
      
      if (count > 0) {
        await masterDataLink.waitFor({ state: 'visible', timeout: 10000 });
        console.log('✓ Master Data link found, highlighting...');
        await highlight(masterDataLink);
        console.log('Clicking Master Data...');
        await masterDataLink.click();
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
        console.log('✓ Master Data clicked successfully');
      } else {
        console.log('⚠️  No Master Data link found with class selectors, trying getByText...');
        // Fallback to getByText
        await expect(page.getByText('Master Data')).toBeVisible({ timeout: 10000 });
        await page.getByText('Master Data').click();
        await page.waitForLoadState('networkidle');
        console.log('✓ Master Data clicked (fallback)');
      }
    });

    // Step 4: Click Classification Master Data
    await test.step('Click Classification Master Data', async () => {
      await expect(page.getByText('Classification Master Data')).toBeVisible({ timeout: 10000 });
      await page.getByText('Classification Master Data').click();
      await page.waitForLoadState('networkidle');
      console.log('✓ Classification Master Data page loaded');
    });

    // Step 5: Click Opportunity Type
    await test.step('Click Opportunity Type', async () => {
      await expect(page.getByText('Opportunity Type')).toBeVisible({ timeout: 15000 });
      await page.getByText('Opportunity Type').click();
      await page.waitForLoadState('networkidle');
      console.log('✓ Opportunity Type page loaded');
    });

    // Step 6: Click delete (trash) icon
    await test.step('Click Delete icon', async () => {
      const deleteBtn = page.locator('[data-button-id="249.GTC.Opportunitytype_Overview.actionButton2"]');
      await expect(deleteBtn).toBeVisible({ timeout: 10000 });
      await expect(deleteBtn.locator('.mx-icon-trash-can')).toBeVisible();
      await deleteBtn.click();
      await page.waitForLoadState('networkidle');
      console.log('✓ Delete icon clicked');
    });

    // Step 7: Confirm deletion by clicking OK
    await test.step('Confirm Delete', async () => {
      const okButton = page.getByRole('button', { name: 'OK' });
      await expect(okButton).toBeVisible({ timeout: 10000 });
      await okButton.click();
      await page.waitForLoadState('networkidle');
      console.log('✓ Record deleted successfully');
    });

    console.log('✅ Test completed successfully');
  });

});
