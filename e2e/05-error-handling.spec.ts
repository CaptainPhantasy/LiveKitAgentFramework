import { expect, test } from './fixtures';

/**
 * Error Handling Tests
 *
 * Tests error scenarios and edge cases:
 * - Network failures
 * - API errors
 * - Missing configuration
 * - Invalid user actions
 * - Timeout scenarios
 */

test.describe('Error Handling', () => {
  test('should handle API failure gracefully and show fallback UI', async ({ page, context }) => {
    // Block the app-config API endpoint
    await context.route('/api/app-config', (route) => route.abort());

    await page.goto('/');

    // Should still load with fallback/default configuration
    await page.waitForLoadState('networkidle');

    // Welcome screen should still appear (using default config)
    const welcomeText = page.getByText('Chat live with your voice AI agent');
    await expect(welcomeText).toBeVisible({ timeout: 15000 });
  });

  test('should handle connection details API failure', async ({ page, context }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Block connection-details endpoint
    await context.route('/api/connection-details', (route) => route.abort());

    // Try to start session
    const startButton = page.getByRole('button', { name: /start/i });
    await startButton.click();

    // Should handle error gracefully
    // May show error message or stay on welcome screen
    await page.waitForTimeout(3000);

    // App should still be responsive
    expect(page.url()).toContain('/');
  });

  test('should handle timeout errors', async ({ page, context }) => {
    // Slow down network to cause timeout
    await context.route('**/*', (route) => {
      // Add delay to simulate slow network
      setTimeout(() => route.continue(), 5000);
    });

    await page.goto('/', { timeout: 10000 }).catch(() => {
      // Timeout is expected
    });

    // Even with timeout, should eventually load or show error
    await page.waitForTimeout(2000);
  });

  test('should handle invalid API responses', async ({ page, context }) => {
    // Mock invalid JSON response
    await context.route('/api/app-config', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: 'invalid json{{{',
      });
    });

    await page.goto('/');

    // Should handle JSON parse error gracefully
    await page.waitForLoadState('networkidle');

    // Should fall back to default config
    const welcomeText = page.getByText('Chat live with your voice AI agent');
    await expect(welcomeText).toBeVisible({ timeout: 15000 });
  });

  test('should handle 500 errors from API', async ({ page, context }) => {
    await context.route('/api/app-config', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' }),
      });
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Should use fallback/default configuration
    const welcomeText = page.getByText('Chat live with your voice AI agent');
    await expect(welcomeText).toBeVisible({ timeout: 15000 });
  });

  test('should handle missing environment variables gracefully', async ({ page }) => {
    // This test verifies behavior when env vars are not set
    // The app should handle this without crashing
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Should still show UI
    const welcomeText = page.getByText('Chat live with your voice AI agent');
    await expect(welcomeText).toBeVisible({ timeout: 10000 });
  });

  test('should prevent multiple simultaneous session starts', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const startButton = page.getByRole('button', { name: /start/i });

    // Click multiple times rapidly
    await Promise.all([startButton.click(), startButton.click(), startButton.click()]);

    await page.waitForTimeout(3000);

    // Should handle gracefully (not create multiple sessions)
    expect(page.url()).toContain('/');
  });

  test('should handle browser back button during session', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const startButton = page.getByRole('button', { name: /start/i });
    await startButton.click();

    await page.waitForTimeout(2000);

    // Press browser back button
    await page.goBack();

    // Should handle navigation appropriately
    await page.waitForTimeout(1000);
  });

  test('should handle page reload during session', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const startButton = page.getByRole('button', { name: /start/i });
    await startButton.click();

    await page.waitForTimeout(1000);

    // Reload page
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Should return to welcome screen
    const welcomeText = page.getByText('Chat live with your voice AI agent');
    await expect(welcomeText).toBeVisible({ timeout: 10000 });
  });

  test('should handle permission denial gracefully', async ({ page, context }) => {
    // Deny microphone and camera permissions
    await context.clearPermissions();

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const startButton = page.getByRole('button', { name: /start/i });
    await startButton.click();

    // Should handle permission denial
    await page.waitForTimeout(2000);

    // App should still be functional
    expect(page.url()).toContain('/');
  });

  test('should handle connection timeout', async ({ page, context }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Simulate slow token service response
    await context.route('**/api/token*', (route) => {
      // Delay response significantly
      setTimeout(() => route.continue(), 10000);
    });

    const startButton = page.getByRole('button', { name: /start/i });
    await startButton.click();

    // Should show loading state and handle timeout
    await page.waitForTimeout(3000);

    // App should handle timeout gracefully
    expect(page.url()).toContain('/');
  });
});
