import { test, expect } from '@playwright/test';
import * as dotenv from 'dotenv';

dotenv.config();

const BASE_URL = process.env.TARGET_URL      ?? 'https://servicesnew-sandbox.mxapps.io/index.html?profile=Responsive';
const EMAIL    = process.env.MENDIX_USERNAME ?? 'bizadmin';
const PASSWORD = process.env.MENDIX_PASSWORD!;

test.describe('ASM GTC - Film Deposition', () => {

  test('Login → Film Deposition → Edit & Delete Record', async ({ page }) => {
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
      await expect(page.getByText('Master Data')).toBeVisible({ timeout: 10000 });
      await page.getByText('Master Data').click();
      await page.waitForLoadState('networkidle');
      console.log('✓ Master Data clicked');
    });

    // Step 4: Click Classification Master Data
    await test.step('Click Classification Master Data', async () => {
      await expect(page.getByText('Classification Master Data')).toBeVisible({ timeout: 10000 });
      await page.getByText('Classification Master Data').click();
      await page.waitForLoadState('networkidle');
      console.log('✓ Classification Master Data page loaded');
    });

    // Step 5: Click Film Deposition tile
    await test.step('Click Film Deposition', async () => {
      await expect(page.getByText('Film Deposition')).toBeVisible({ timeout: 15000 });
      await page.getByText('Film Deposition').click();
      await page.waitForLoadState('networkidle');
      await expect(page.getByText('Film Deposition')).toBeVisible({ timeout: 15000 });
      console.log('✓ Film Deposition page loaded');
    });

    // Step 6: Click edit icon on row 9 (nth-child 10)
    await test.step('Click Edit on row 9', async () => {
      const editButton = page.locator(
        'div:nth-child(10) > div > .td-custom-content > .mx-link.mx-name-actionButton1'
      );
      await expect(editButton).toBeVisible({ timeout: 15000 });
      await editButton.click();
      await page.waitForLoadState('networkidle');
      console.log('✓ Edit form opened');
    });

    // Step 7: Update Name field and Save
    await test.step('Update Name and Save', async () => {
      const nameField = page.getByRole('textbox', { name: 'Name' });
      await expect(nameField).toBeVisible({ timeout: 10000 });
      await nameField.fill('gold');

      await page.getByRole('button', { name: 'Save' }).click();
      await page.waitForLoadState('networkidle');
      console.log('✓ Record updated and saved');
    });

    // Step 8: Click delete icon on row 9 (nth-child 10)
    await test.step('Click Delete on row 9', async () => {
      const deleteButton = page.locator(
        'div:nth-child(10) > div > .td-custom-content > .mx-link.mx-name-actionButton2'
      );
      await expect(deleteButton).toBeVisible({ timeout: 15000 });
      await deleteButton.click();
      console.log('✓ Delete confirmation dialog opened');
    });

    // Step 9: Confirm deletion by clicking OK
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
