import { test, expect } from '@playwright/test';

test('app loads and shows console output', async ({ page }) => {
  const consoleMessages: string[] = [];
  const errors: string[] = [];

  // Capture console messages
  page.on('console', (msg) => {
    const text = `[${msg.type().toUpperCase()}] ${msg.text()}`;
    consoleMessages.push(text);
    console.log('Browser console:', text);
  });

  // Capture JavaScript errors
  page.on('pageerror', (error) => {
    const errorText = `[ERROR] ${error.message}`;
    errors.push(errorText);
    console.log('Browser error:', errorText);
  });

  // Navigate to the app
  await page.goto('/');

  // Wait for the page to load
  await expect(page.locator('h1')).toContainText('When to Dry');

  // Check if the get location button exists
  const locationButton = page.locator('#getLocationBtn');
  await expect(locationButton).toBeVisible();

  // Print all console messages and errors
  console.log('\n=== CONSOLE MESSAGES ===');
  consoleMessages.forEach(msg => console.log(msg));
  
  console.log('\n=== ERRORS ===');
  errors.forEach(err => console.log(err));
  
  // Check if there are any JavaScript errors
  if (errors.length > 0) {
    console.log(`\n❌ Found ${errors.length} JavaScript errors`);
    errors.forEach(err => console.log(`  - ${err}`));
  } else {
    console.log('\n✅ No JavaScript errors found');
  }

  // Take a screenshot for debugging
  await page.screenshot({ path: 'test-results/app-loaded.png', fullPage: true });
  
  // Test clicking the location button (will likely fail due to geolocation permissions)
  console.log('\n=== TESTING LOCATION BUTTON ===');
  await locationButton.click();
  
  // Wait a bit to see what happens
  await page.waitForTimeout(2000);
  
  // Check what's visible after clicking
  const loadingVisible = await page.locator('#loading').isVisible();
  const errorVisible = await page.locator('#error').isVisible();
  
  console.log(`Loading visible: ${loadingVisible}`);
  console.log(`Error visible: ${errorVisible}`);
  
  if (errorVisible) {
    const errorMessage = await page.locator('#errorMessage').textContent();
    console.log(`Error message: ${errorMessage}`);
  }
});

test('check for module loading', async ({ page }) => {
  const networkRequests: string[] = [];
  
  page.on('request', (request) => {
    networkRequests.push(`${request.method()} ${request.url()}`);
  });
  
  page.on('response', (response) => {
    if (!response.ok()) {
      console.log(`❌ Failed request: ${response.status()} ${response.url()}`);
    }
  });

  await page.goto('/');
  
  // Wait for all network requests to complete
  await page.waitForLoadState('networkidle');
  
  console.log('\n=== NETWORK REQUESTS ===');
  networkRequests.forEach(req => console.log(req));
});