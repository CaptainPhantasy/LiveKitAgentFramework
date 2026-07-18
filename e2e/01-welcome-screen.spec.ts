import { expect, test } from './fixtures';

/**
 * Welcome Screen Tests
 *
 * Tests the initial welcome screen that users see when they first visit the app.
 * This includes UI elements, branding, and the initial call-to-action button.
 */
test.describe('Welcome Screen', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load and display the welcome screen', async ({ page }) => {
    // Wait for the page to be fully loaded
    await page.waitForLoadState('networkidle');

    // Verify the welcome screen is visible
    // Look for the welcome message text
    const welcomeText = page.getByText('Chat live with your voice AI agent');
    await expect(welcomeText).toBeVisible({ timeout: 10000 });

    // Verify the welcome image/icon is present
    const welcomeImage = page.locator('svg').first();
    await expect(welcomeImage).toBeVisible();
  });

  test('should display the start call button', async ({ page }) => {
    await page.waitForLoadState('networkidle');

    // Look for the start button - it should have text like "Start call" or similar
    const startButton = page.getByRole('button', { name: /start/i });
    await expect(startButton).toBeVisible();
    await expect(startButton).toBeEnabled();
  });

  test('should display the help link at the bottom', async ({ page }) => {
    await page.waitForLoadState('networkidle');

    // Scroll to bottom to see the help link
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    // Wait a bit for scroll to complete
    await page.waitForTimeout(500);

    // Look for the help link about Voice AI quickstart
    // Try multiple strategies to find the link
    const helpLink = page
      .getByRole('link', { name: /Voice AI quickstart|quickstart/i })
      .or(page.locator('a[href*="docs.livekit.io"]'))
      .first();

    await expect(helpLink).toBeVisible({ timeout: 5000 });
    const href = await helpLink.getAttribute('href');
    expect(href).toContain('docs.livekit.io');
    await expect(helpLink).toHaveAttribute('target', '_blank');
    await expect(helpLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  test('should have proper page title', async ({ page }) => {
    await page.waitForLoadState('networkidle');

    // Check that page title is set (should come from app config)
    const title = await page.title();
    expect(title).toBeTruthy();
    expect(title.length).toBeGreaterThan(0);
  });

  test('should show loading state initially', async ({ page }) => {
    // Navigate and check for loading state or welcome screen
    // Loading might appear very briefly, so we check for either
    const loadingText = page.getByText('Loading...');
    const welcomeText = page.getByText('Chat live with your voice AI agent');

    // Wait for either loading to appear (briefly) or welcome screen (if loading is fast)
    try {
      await expect(loadingText).toBeVisible({ timeout: 1000 });
    } catch {
      // Loading might have already finished - that's okay
    }

    // After loading, welcome screen should be visible
    await page.waitForLoadState('networkidle');
    await expect(welcomeText).toBeVisible({ timeout: 10000 });
  });

  test('should be responsive on mobile viewport', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    await page.waitForLoadState('networkidle');

    // Verify welcome screen elements are still visible and properly laid out
    const welcomeText = page.getByText('Chat live with your voice AI agent');
    await expect(welcomeText).toBeVisible();

    const startButton = page.getByRole('button', { name: /start/i });
    await expect(startButton).toBeVisible();
    await expect(startButton).toBeEnabled();
  });

  test('should be responsive on tablet viewport', async ({ page }) => {
    // Set tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });

    await page.waitForLoadState('networkidle');

    const welcomeText = page.getByText('Chat live with your voice AI agent');
    await expect(welcomeText).toBeVisible();

    const startButton = page.getByRole('button', { name: /start/i });
    await expect(startButton).toBeVisible();
  });

  test('should expose the start action as a keyboard-accessible button', async ({ page }) => {
    await page.waitForLoadState('networkidle');

    const startButton = page.getByRole('button', { name: /start/i });

    // Native buttons have an implicit button role; an explicit role attribute is unnecessary.
    await expect(startButton).toBeVisible();
    await expect(startButton).toBeEnabled();
    await expect(startButton).toHaveAccessibleName(/start call/i);

    // Button should be keyboard accessible
    await startButton.focus();
    await expect(startButton).toBeFocused();
  });
});
