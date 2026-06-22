import { test, expect } from '@playwright/test';
import * as dotenv from 'dotenv';

dotenv.config();

type PWPage = import('@playwright/test').Page;

// Click the dashboard arrow-circle icon (proven selector from 002 spec) by clicking its parent button.
async function clickArrowIcon(page: PWPage) {
  const arrowIcon = page.locator('span.mx-icon-lined.mx-icon-arrow-circle-right').first();
  await arrowIcon.waitFor({ state: 'visible', timeout: 30000 });
  await arrowIcon.locator('..').click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);
}

// Navigate from the post-login dashboard to the Assessment Approvers list.
// The arrow-circle icon lands directly on the Blocked Orders List; from there the
// top menu exposes "Setting" -> Master Data -> Classification Master Data -> Assessment Approvers.
async function navigateToAssessmentApprovers(page: PWPage) {
  await clickArrowIcon(page);
  await expect(page.getByRole('heading', { name: 'Blocked Orders List' })).toBeVisible({ timeout: 25000 });

  await page.getByText('Setting', { exact: true }).click();
  await page.waitForTimeout(1500);
  await page.getByText('Master Data').click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  await page.getByText('Classification Master Data').click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  await page.getByText('Assessment Approvers').click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
}

test('test', async ({ page }) => {
  test.setTimeout(180000);

  const baseUrl  = process.env.TARGET_URL ?? 'https://servicesnew-sandbox.mxapps.io/index.html?profile=Responsive';
  const email    = process.env.MENDIX_USERNAME ?? 'bizadmin';
  const password = process.env.MENDIX_PASSWORD!;

  await page.goto(baseUrl);
  await page.waitForLoadState('networkidle');
  await page.locator('input[type="text"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);
 
  // Navigate to Assessment Approvers using the proven 002-spec sequence.
  await navigateToAssessmentApprovers(page);
 
  await page.getByRole('button', { name: 'Add New Approvers' }).click();
  await page.locator('#downshift-18-toggle-button').getByRole('img').click();
  await page.getByLabel('New Assessment Approver').getByText('Assessor1', { exact: true }).click();
  await page.getByRole('combobox', { name: 'Product line' }).click();
  await page.getByLabel('New Assessment Approver').getByText('PECVD').click();
  await page.getByRole('combobox', { name: 'Process Module' }).click();
  await page.getByRole('option', { name: 'Arius LK VX', exact: true }).click();
  // Process Module / Film deposition are multi-select listboxes that stay open and overlap
  // the fields below. Collapse via the dialog heading (Escape would close the whole modal).
  await page.getByRole('heading', { name: 'New Assessment Approver' }).click();
  await page.waitForTimeout(500);
  await page.getByRole('combobox', { name: 'Film deposition' }).click();
  await page.getByRole('option', { name: 'SiN', exact: true }).click();
  await page.getByRole('heading', { name: 'New Assessment Approver' }).click();
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Save' }).click();
  await page.waitForLoadState('networkidle');
  await page.goto(baseUrl);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);
  await navigateToAssessmentApprovers(page);
 
  // Edit the row we just created (PECVD / Arius LK VX / SiN): change Film deposition SiN -> MX.
  await page.getByRole('row', { name: 'Assessor1@mailinator.com PECVD Arius LK VX SiN' })
    .first().getByRole('button', { name: 'Edit' }).click();
  const editDialog = page.getByRole('dialog', { name: 'Edit Assessment Approver' });
  await expect(editDialog).toBeVisible({ timeout: 15000 });
  // Film deposition is the last field; clear its current value, then select MX.
  await editDialog.getByRole('button', { name: 'Clear selection' }).last().click();
  await page.waitForTimeout(500);
  await page.getByRole('combobox', { name: 'Film deposition' }).click();
  await page.getByRole('option', { name: 'MX', exact: true }).click();
  await page.getByRole('heading', { name: 'Edit Assessment Approver' }).click();
  await page.waitForTimeout(500);
  await editDialog.getByRole('button', { name: 'Save' }).click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
 
  // Delete the now-edited row (PECVD / Arius LK VX / MX) and confirm.
  await page.getByRole('row', { name: 'Assessor1@mailinator.com PECVD Arius LK VX MX' })
    .first().getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'OK' }).click();
  await page.waitForLoadState('networkidle');
});