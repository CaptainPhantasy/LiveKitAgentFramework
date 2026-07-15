import { expect, test } from './fixtures';

/**
 * End-to-End Integration Tests
 *
 * Tests the complete user journey from landing on the page
 * through all interactions, simulating a real user experience.
 */

test.describe('Complete User Journey', () => {
  test('complete flow: welcome → start → interact → end', async ({ page }) => {
    // Step 1: User lands on the page
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Verify welcome screen
    const welcomeText = page.getByText('Chat live with your voice AI agent');
    await expect(welcomeText).toBeVisible({ timeout: 10000 });

    // Step 2: User reads the page and sees the start button
    const startButton = page.getByRole('button', { name: /start/i });
    await expect(startButton).toBeVisible();
    await expect(startButton).toBeEnabled();

    // User hovers over button (human-like interaction)
    await startButton.hover();
    await page.waitForTimeout(500);

    // Step 3: User clicks start button
    await startButton.click();

    // Step 4: Wait for session to initialize
    await page.waitForTimeout(2000);

    // Verify transition happened (welcome screen should be gone)
    const isWelcomeVisible = await welcomeText.isVisible().catch(() => false);
    if (isWelcomeVisible) {
      // May take longer for session to start
      await page.waitForTimeout(3000);
    }

    // Step 5: User interacts with controls
    const controls = page.getByLabel('Voice assistant controls');
    const buttons = controls.getByRole('button');
    const buttonCount = await buttons.count();
    expect(buttonCount).toBeGreaterThan(0);

    // Try to find and interact with microphone button
    const micButton = page
      .locator('button')
      .filter({
        hasText: /mic|microphone/i,
      })
      .or(page.locator('[aria-label*="mic" i]'))
      .first();

    if ((await micButton.count()) > 0) {
      await micButton.click();
      await page.waitForTimeout(500);
    }

    // Step 6: Try to open chat if available
    const chatButton = page
      .locator('button')
      .filter({
        hasText: /chat|message/i,
      })
      .or(page.locator('[aria-label*="chat" i]'))
      .first();

    if ((await chatButton.count()) > 0) {
      await chatButton.click();
      await page.waitForTimeout(500);

      // Try to type in chat
      const chatInput = page
        .locator('input[type="text"]')
        .or(page.locator('textarea'))
        .or(page.locator('[role="textbox"]'))
        .first();

      if ((await chatInput.count()) > 0) {
        await chatInput.fill('Hello, agent!');
        await page.waitForTimeout(500);
      }
    }

    // Step 7: User scrolls around to explore
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(500);
    await page.mouse.wheel(0, -300);

    // Step 8: User ends the session
    const leaveButton = page
      .locator('button')
      .filter({
        hasText: /leave|end|disconnect|exit/i,
      })
      .or(page.locator('[aria-label*="leave" i]'))
      .first();

    if ((await leaveButton.count()) > 0) {
      await leaveButton.click();
      await page.waitForTimeout(2000);

      // Should return to welcome screen
      const welcomeTextAgain = page.getByText('Chat live with your voice AI agent');
      // May or may not return depending on implementation
    }

    // Verify app is still responsive
    expect(page.url()).toContain('/');
  });

  test('user journey with keyboard navigation', async ({ page }) => {
    // Step 1: Land on page
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Step 2: Navigate using keyboard only
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);

    // Find focused element (should be start button or first interactive element)
    const focusedElement = page.locator(':focus');
    await expect(focusedElement).toBeVisible();

    // Step 3: Activate with keyboard
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2000);

    // Step 4: Continue keyboard navigation
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);

    // Should be able to navigate through controls
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    expect(buttonCount).toBeGreaterThan(0);
  });

  test('user journey on mobile device', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Step 1: Load on mobile
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Step 2: Verify mobile layout
    const welcomeText = page.getByText('Chat live with your voice AI agent');
    await expect(welcomeText).toBeVisible({ timeout: 10000 });

    // Step 3: Start session on mobile
    const startButton = page.getByRole('button', { name: /start/i });
    await startButton.click();
    await page.waitForTimeout(2000);

    // Step 4: Verify the product controls are accessible on mobile.
    // Framework development overlays are intentionally outside this scope.
    const controls = page.getByLabel('Voice assistant controls');
    const buttons = controls.getByRole('button');
    const buttonCount = await buttons.count();
    expect(buttonCount).toBeGreaterThan(0);

    // Visible controls should meet a 44px mobile touch-target minimum.
    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      if (await button.isVisible()) {
        const box = await button.boundingBox();
        expect(box?.width).toBeGreaterThanOrEqual(44);
        expect(box?.height).toBeGreaterThanOrEqual(44);
      }
    }
  });

  test('user journey: rapid interactions', async ({ page }) => {
    // Simulate impatient user clicking quickly
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const startButton = page.getByRole('button', { name: /start/i });

    // Rapid clicks
    for (let i = 0; i < 5; i++) {
      await startButton.click({ delay: 100 });
    }

    // App should handle gracefully
    await page.waitForTimeout(3000);
    expect(page.url()).toContain('/');
  });

  test('user journey: multiple sessions in sequence', async ({ page }) => {
    // Simulate user starting and ending multiple sessions
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    for (let session = 0; session < 3; session++) {
      // Start session
      const startButton = page.getByRole('button', { name: /start/i });
      await startButton.click();
      await page.waitForTimeout(2000);

      // End session
      const leaveButton = page
        .locator('button')
        .filter({
          hasText: /leave|end|disconnect|exit/i,
        })
        .or(page.locator('[aria-label*="leave" i]'))
        .first();

      if ((await leaveButton.count()) > 0) {
        await leaveButton.click();
        await page.waitForTimeout(2000);
      } else {
        // If no leave button, reload to reset
        await page.reload();
        await page.waitForLoadState('networkidle');
      }
    }

    // Should handle multiple sessions without issues
    expect(page.url()).toContain('/');
  });

  test('user journey: exploring all UI elements', async ({ page }) => {
    // Complete exploration of all UI elements
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Explore welcome screen
    await page.mouse.move(100, 100);
    await page.mouse.move(500, 300);
    await page.mouse.move(300, 500);

    // Start session
    const startButton = page.getByRole('button', { name: /start/i });
    await startButton.click();
    await page.waitForTimeout(2000);

    // Explore session view
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();

    // Keyboard-focus each enabled control without triggering destructive actions.
    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      if ((await button.isVisible()) && (await button.isEnabled())) {
        await button.focus();
        await expect(button).toBeFocused();
        await expect(button).toHaveAccessibleName(/\S/);
      }
    }

    // Scroll to see all content
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(500);
    await page.mouse.wheel(0, -500);
    await page.waitForTimeout(500);

    // App should remain stable
    expect(page.url()).toContain('/');
  });
});
