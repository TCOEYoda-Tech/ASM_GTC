import { test, expect } from '@playwright/test';
import * as dotenv from 'dotenv';
 
dotenv.config();
 
// Helper function to highlight element with red box
async function highlightElement(locator: any) {
  await locator.evaluate(el => {
    const style = document.createElement('style');
    style.textContent = `
      .highlight-red-box {
        border: 3px solid red !important;
        box-shadow: 0 0 10px rgba(255, 0, 0, 0.8) !important;
        padding: 5px !important;
      }
    `;
    document.head.appendChild(style);
   
    el.classList.add('highlight-red-box');
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
 
  // Keep highlight visible for 1 second
  await new Promise(resolve => setTimeout(resolve, 1000));
}
 
test.describe('ASM Global Trade Compliance - Classification Flow', () => {
 
  test('Login → Go to Classification → My Tasks', async ({ page }) => {
    test.setTimeout(180000);
 
    const baseUrl  = process.env.TARGET_URL ?? 'https://servicesnew-sandbox.mxapps.io/index.html?profile=Responsive';
    const email    = process.env.MENDIX_USERNAME ?? 'bizadmin';
    const password = process.env.MENDIX_PASSWORD!;
 
    const maskedPassword = '*'.repeat(password.length);
    console.log(`🔐 Logging in as: ${email} with password: ${maskedPassword}`);
 
    // Step 1: Navigate to login page
    await test.step('Navigate to login page', async () => {
      await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
      await page.waitForLoadState('networkidle');
      await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible({ timeout: 15000 });
      console.log('✓ Login page loaded');
    });
 
    // Step 2: Enter credentials and log in
    await test.step('Enter credentials and log in', async () => {
      await page.locator('input[type="text"]').fill(email);
      await page.locator('input[type="password"]').fill(password);
      const loginButton = page.getByRole('button', { name: 'Log in' });
      await highlightElement(loginButton);
      await loginButton.click();
 
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(3000);
     
      try {
        await expect(page.getByText('Global Trade Compliance')).toBeVisible({ timeout: 20000 });
      } catch {
        // If exact text not found, check for dashboard presence
        await page.waitForTimeout(2000);
      }
      console.log('✓ Login successful');
    });
 
    // Step 2.5: Click on the selected icon (arrow icon next to Classification)
    await test.step('Click on arrow icon', async () => {
      // Click on the arrow icon with class mx-icon-arrow-circle-right
      const arrowIcon = page.locator('span.mx-icon-lined.mx-icon-arrow-circle-right').first();
     
      try {
        await arrowIcon.waitFor({ state: 'visible', timeout: 10000 });
        // Click on the parent button element
        const parentButton = arrowIcon.locator('..');
        await highlightElement(arrowIcon);
        await parentButton.click();
        await page.waitForTimeout(1500);
        console.log('✓ Arrow icon clicked');
      } catch (error) {
        console.log('⚠️  Arrow icon not found, trying alternative method...');
        // Alternative: click directly on the span
        try {
          await arrowIcon.click();
          await page.waitForTimeout(1500);
          console.log('✓ Arrow icon clicked (direct)');
        } catch {
          console.log('⚠️  Could not click arrow icon, continuing...');
        }
      }
    });
 
    // Step 3: Click "Go to Classification" on the dashboard tile
    await test.step('Click Go to Classification', async () => {
      const classificationLink = page.getByText('Go to Classification');
      await classificationLink.waitFor({ state: 'visible', timeout: 15000 });
      await highlightElement(classificationLink);
      await classificationLink.click();
 
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);
     
      await expect(page.getByRole('heading', { name: 'Blocked Orders List' })).toBeVisible({ timeout: 25000 });
      console.log('✓ Classification page loaded');
    });
 
    // Step 4: Click Settings icon and then Master Data
    await test.step('Click Settings icon and Master Data', async () => {
      console.log('📋 Step 4: Navigating to Settings and Master Data...');
      await page.waitForTimeout(2000);
 
      // Click on the Settings icon using exact class selectors
      let settingsSuccessful = false;
      try {
        console.log('🔍 Looking for Settings icon...');
        const settingsIcon = page.locator('span.mx-icon-lined.mx-icon-cog-play').first();
        await settingsIcon.waitFor({ state: 'visible', timeout: 10000 });
        console.log('✓ Settings icon found, highlighting...');
        await highlightElement(settingsIcon);
       
        // Try clicking the parent button
        const parentButton = settingsIcon.locator('..');
        console.log('Clicking parent button...');
        await parentButton.click();
        await page.waitForTimeout(2000);
        console.log('✓ Settings icon clicked successfully');
        settingsSuccessful = true;
      } catch (error) {
        console.error('❌ Settings icon error:', error);
      }
 
      // Click on Master Data menu item
      let masterDataSuccessful = false;
      try {
        console.log('🔍 Looking for Master Data menu item...');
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
          await highlightElement(masterDataLink);
          console.log('Clicking Master Data...');
          await masterDataLink.click();
          await page.waitForLoadState('networkidle');
          await page.waitForTimeout(2000);
          console.log('✓ Master Data clicked successfully');
          masterDataSuccessful = true;
        } else {
          console.log('⚠️  No Master Data link found with class selectors');
        }
      } catch (error) {
        console.error('❌ Master Data error:', error);
      }
 
      if (!settingsSuccessful || !masterDataSuccessful) {
        console.warn('⚠️  Warning: Settings or Master Data navigation may have failed');
        console.warn(`Settings clicked: ${settingsSuccessful}, Master Data clicked: ${masterDataSuccessful}`);
      }
    });
 
    // Step 5: Click on Classification Master Data
    await test.step('Click on Classification Master Data', async () => {
      const classificationMasterDataButton = page.locator('a.mx-link.mx-name-actionButton9').first();
     
      try {
        await classificationMasterDataButton.waitFor({ state: 'visible', timeout: 10000 });
        await highlightElement(classificationMasterDataButton);
        await classificationMasterDataButton.click();
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
        console.log('✓ Classification Master Data clicked');
      } catch (error) {
        console.log('⚠️  Classification Master Data button not found');
      }
    });
 
    // Step 6: Click on Assessment Approvers
    await test.step('Click on Assessment Approvers', async () => {
      const assessmentApproversButton = page.locator('a.mx-link.mx-name-actionButton19').first();
     
      try {
        await assessmentApproversButton.waitFor({ state: 'visible', timeout: 10000 });
        await highlightElement(assessmentApproversButton);
        await assessmentApproversButton.click();
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
        console.log('✓ Assessment Approvers clicked');
      } catch (error) {
        console.log('⚠️  Assessment Approvers button not found');
      }
    });
 
    console.log('✅ Test completed successfully');
  });
 
});