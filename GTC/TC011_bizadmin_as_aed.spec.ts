import { test, expect } from '@playwright/test';
import * as dotenv from 'dotenv';

dotenv.config();

const BASE_URL = process.env.TARGET_URL      ?? 'https://servicesnew-sandbox.mxapps.io/index.html?profile=Responsive';
const EMAIL    = process.env.MENDIX_USERNAME ?? 'bizadmin';
const PASSWORD = process.env.MENDIX_PASSWORD!;

test.describe('ASM GTC - Assessment Approvers', () => {

  test('Login → Assessment Approvers → Add, Edit & Delete', async ({ page }) => {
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

    // Step 5: Click Assessment Approvers tile
    await test.step('Click Assessment Approvers', async () => {
      await expect(page.getByText('Assessment Approvers')).toBeVisible({ timeout: 15000 });
      await page.getByText('Assessment Approvers').click();
      await page.waitForLoadState('networkidle');
      await expect(page.getByText('Assessment Approvers')).toBeVisible({ timeout: 15000 });
      console.log('✓ Assessment Approvers page loaded');
    });

    // Step 6: Click Add New Approvers button
    await test.step('Click Add New Approvers', async () => {
      const addButton = page.getByRole('button', { name: 'Add New Approvers' });
      await expect(addButton).toBeVisible({ timeout: 15000 });
      await addButton.click();
      await page.waitForLoadState('networkidle');
      console.log('✓ Add Approvers form opened');
    });

    // Step 7: Fill all dropdown fields in the New Assessment Approver form and Save
    await test.step('Fill Approver form and Save', async () => {

      // Helper: open a labelled combobox, type to search, click the matching option
      async function selectComboOption(label: string, value: string) {
        const group = page.locator('.form-group', {
          has: page.locator(`label:has-text("${label}")`)
        });
        await group.locator('.widget-combobox-down-arrow-icon').click();
        await group.locator('input[role="combobox"]').fill(value);
        const option = page.locator('.widget-combobox-menu-option, [role="option"]', {
          hasText: value
        }).first();
        await expect(option).toBeVisible({ timeout: 10000 });
        await option.click();
        console.log(`✓ ${label} → ${value}`);
      }

      // User ID: Assesor3
      await selectComboOption('User ID', 'Assesor3');

      // Product line: TestProduct_1781854201921_440
      await selectComboOption('Product line', 'TestProduct_1781854201921_440');

      // Process Module: multi-select — Arius LK VX, Intrepid ES
      const pmGroup = page.locator('.form-group', {
        has: page.locator('label:has-text("Process Module")')
      });
      await pmGroup.locator('.widget-combobox-down-arrow-icon').click();
      await pmGroup.locator('input[role="combobox"]').fill('Arius LK VX');
      await page.locator('.widget-combobox-menu-option, [role="option"]', {
        hasText: 'Arius LK VX'
      }).first().click();
      await pmGroup.locator('input[role="combobox"]').fill('Intrepid ES');
      await page.locator('.widget-combobox-menu-option, [role="option"]', {
        hasText: 'Intrepid ES'
      }).first().click();
      console.log('✓ Process Module → Arius LK VX, Intrepid ES');

      // Film deposition: multi-select — Metal, Metal Nitride
      const fdGroup = page.locator('.form-group', {
        has: page.locator('label:has-text("Film deposition")')
      });
      await fdGroup.locator('.widget-combobox-down-arrow-icon').click();
      await fdGroup.locator('input[role="combobox"]').fill('Metal');
      await page.locator('.widget-combobox-menu-option, [role="option"]', {
        hasText: 'Metal'
      }).first().click();
      await fdGroup.locator('input[role="combobox"]').fill('Metal Nitride');
      await page.locator('.widget-combobox-menu-option, [role="option"]', {
        hasText: 'Metal Nitride'
      }).first().click();
      console.log('✓ Film deposition → Metal, Metal Nitride');

      await page.getByRole('button', { name: 'Save' }).click();
      await page.waitForLoadState('networkidle');
      console.log('✓ Approver form saved');
    });

    // Step 8: Click edit icon on row 1
    await test.step('Click Edit on row 1', async () => {
      const editButton = page.locator(
        'div:nth-child(2) > div > .td-custom-content > .mx-link.mx-name-actionButton1'
      );
      await expect(editButton).toBeVisible({ timeout: 15000 });
      await editButton.click();
      await page.waitForLoadState('networkidle');
      console.log('✓ Edit form opened');
    });

    // Step 9: Update approver form fields and Save
    await test.step('Update Approver form and Save', async () => {

      // Helper: clear existing value and select a new one from a labelled combobox
      async function updateComboOption(label: string, value: string) {
        const group = page.locator('.form-group', {
          has: page.locator(`label:has-text("${label}")`)
        });
        // Clear existing selection if present
        const clearBtn = group.locator('.widget-combobox-clear-button, [aria-label="clear"]').first();
        if (await clearBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
          await clearBtn.click();
        }
        await group.locator('.widget-combobox-down-arrow-icon').click();
        await group.locator('input[role="combobox"]').fill(value);
        const option = page.locator('.widget-combobox-menu-option, [role="option"]', {
          hasText: value
        }).first();
        await expect(option).toBeVisible({ timeout: 10000 });
        await option.click();
        console.log(`✓ ${label} → ${value}`);
      }

      // User ID: Assesor3 (unchanged)
      await updateComboOption('User ID', 'Assesor3');

      // Product line: Edited_1781869401820
      await updateComboOption('Product line', 'Edited_1781869401820');

      // Process Module: multi-select — Arius LK VX, Intrepid ES
      const pmGroup = page.locator('.form-group', {
        has: page.locator('label:has-text("Process Module")')
      });
      await pmGroup.locator('.widget-combobox-down-arrow-icon').click();
      await pmGroup.locator('input[role="combobox"]').fill('Arius LK VX');
      await page.locator('.widget-combobox-menu-option, [role="option"]', {
        hasText: 'Arius LK VX'
      }).first().click();
      await pmGroup.locator('input[role="combobox"]').fill('Intrepid ES');
      await page.locator('.widget-combobox-menu-option, [role="option"]', {
        hasText: 'Intrepid ES'
      }).first().click();
      console.log('✓ Process Module → Arius LK VX, Intrepid ES');

      // Film deposition: multi-select — MX, SiN
      const fdGroup = page.locator('.form-group', {
        has: page.locator('label:has-text("Film deposition")')
      });
      await fdGroup.locator('.widget-combobox-down-arrow-icon').click();
      await fdGroup.locator('input[role="combobox"]').fill('MX');
      await page.locator('.widget-combobox-menu-option, [role="option"]', {
        hasText: 'MX'
      }).first().click();
      await fdGroup.locator('input[role="combobox"]').fill('SiN');
      await page.locator('.widget-combobox-menu-option, [role="option"]', {
        hasText: 'SiN'
      }).first().click();
      console.log('✓ Film deposition → MX, SiN');

      await page.getByRole('button', { name: 'Save' }).click();
      await page.waitForLoadState('networkidle');
      console.log('✓ Approver updated and saved');
    });

    // Step 10: Click delete icon on row 1
    await test.step('Click Delete on row 1', async () => {
      const deleteButton = page.locator(
        'div:nth-child(2) > div > .td-custom-content > .mx-link.mx-name-actionButton2'
      );
      await expect(deleteButton).toBeVisible({ timeout: 15000 });
      await deleteButton.click();
      console.log('✓ Delete confirmation dialog opened');
    });

    // Step 11: Confirm deletion by clicking OK
    await test.step('Confirm Delete', async () => {
      const okButton = page.getByRole('button', { name: 'OK' });
      await expect(okButton).toBeVisible({ timeout: 10000 });
      await okButton.click();
      await page.waitForLoadState('networkidle');
      console.log('✓ Approver deleted successfully');
    });

    console.log('✅ Test completed successfully');
  });

});
