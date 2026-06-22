import { test, expect } from '@playwright/test';
import * as dotenv from 'dotenv';

dotenv.config();

const BASE_URL = process.env.TARGET_URL  ?? 'https://servicesnew-sandbox.mxapps.io/index.html?profile=Responsive';
const EMAIL    = process.env.A1_USERNAME ?? 'Assessor1';
const PASSWORD = process.env.A1_PASSWORD!;

test.describe('ASM GTC - Assessor1 Survey Workflow', () => {

  test('Login → Open Task → Complete Survey', async ({ page }) => {
    test.setTimeout(180000);

    if (!PASSWORD) throw new Error('A1_PASSWORD is not set in the .env file');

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

    // Step 2: Open the first task (survey opens in a popup)
    await test.step('Open first task', async () => {
      await expect(page.getByRole('button', { name: /open/i }).first()).toBeVisible({ timeout: 15000 });

      const popupPromise = page.waitForEvent('popup', { timeout: 15000 });
      await page.getByRole('button', { name: /open/i }).first().click();
      const surveyPage = await popupPromise;
      await surveyPage.waitForLoadState('domcontentloaded');

      // Store popup reference for subsequent steps
      (page as any)._surveyPage = surveyPage;
      console.log('✓ Survey popup opened');
    });

    // Step 3: Page 1 — select Yes, click Next
    await test.step('Survey Page 1 — select Yes', async () => {
      const surveyPage = (page as any)._surveyPage;

      await surveyPage.locator('div').filter({ hasText: /^Yes$/ }).click();
      await surveyPage.getByRole('button', { name: 'Next' }).click();
      await surveyPage.waitForLoadState('domcontentloaded');
      console.log('✓ Page 1 completed');
    });

    // Step 4: Remaining pages — select Yes and submit
    await test.step('Complete remaining survey pages', async () => {
      const surveyPage = (page as any)._surveyPage;

      await surveyPage.locator('button[data-button-id$="ReviewSurveyBlockOrder_Workflow_Page.actionButton7"]').click();
      await surveyPage.getByRole('radio', { name: 'Yes' }).check();
      await surveyPage.getByRole('button', { name: 'Submit' }).click();
      await surveyPage.getByRole('button', { name: 'OK' }).click();

      await surveyPage.getByRole('button', { name: 'Submit' }).click();
      await surveyPage.getByRole('button', { name: 'OK' }).click();

      await surveyPage.getByRole('button', { name: 'Submit' }).click();
      await surveyPage.getByRole('button', { name: 'OK' }).click();

      await surveyPage.getByText('Page 1').click();
      await surveyPage.getByRole('radio', { name: 'Yes' }).check();

      console.log('✓ Survey completed');
    });

    console.log('✅ Test completed successfully');
  });

});
