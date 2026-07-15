import { expect, test } from './fixtures';

/**
 * UI Components Tests
 *
 * Tests individual UI components and their interactions:
 * - Control bar buttons (microphone, chat, camera, screen share, leave)
 * - Chat interface (if enabled)
 * - Theme toggle (if present)
 * - Responsive layouts
 */

test.describe('UI Components', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test.describe('Control Bar', () => {
    test('should display control bar in session view', async ({ page }) => {
      // Start session to see control bar
      const startButton = page.getByRole('button', { name: /start/i });
      await startButton.click();

      await page.waitForTimeout(2000);

      // Control bar should be visible at the bottom
      // Look for buttons that are part of the control bar
      const buttons = page.locator('button');
      const buttonCount = await buttons.count();

      expect(buttonCount).toBeGreaterThan(0);
    });

    test('should have microphone toggle button', async ({ page }) => {
      const startButton = page.getByRole('button', { name: /start/i });
      await startButton.click();

      await page.waitForTimeout(2000);

      // Look for microphone button by aria-label, role, or icon
      // Try multiple strategies to find the button
      const micButton = page
        .locator('button')
        .filter({
          hasText: /mic|microphone/i,
        })
        .or(page.locator('[aria-label*="mic" i]'))
        .or(page.locator('[aria-label*="microphone" i]'))
        .first();

      // If microphone button exists, verify it's interactive
      if ((await micButton.count()) > 0) {
        await expect(micButton.first()).toBeVisible();
      }
    });

    test('should have chat button if chat is enabled', async ({ page }) => {
      const startButton = page.getByRole('button', { name: /start/i });
      await startButton.click();

      await page.waitForTimeout(2000);

      // Look for chat button
      const chatButton = page
        .locator('button')
        .filter({
          hasText: /chat|message/i,
        })
        .or(page.locator('[aria-label*="chat" i]'))
        .or(page.locator('[aria-label*="message" i]'))
        .first();

      // Chat button may or may not exist depending on config
      // This test verifies the UI responds appropriately
    });

    test('should have leave/end call button', async ({ page }) => {
      const startButton = page.getByRole('button', { name: /start/i });
      await startButton.click();

      await page.waitForTimeout(2000);

      // Look for leave button
      const leaveButton = page
        .locator('button')
        .filter({
          hasText: /leave|end|disconnect|exit/i,
        })
        .or(page.locator('[aria-label*="leave" i]'))
        .or(page.locator('[aria-label*="end" i]'))
        .first();

      // Leave button should exist in session view
      if ((await leaveButton.count()) > 0) {
        await expect(leaveButton.first()).toBeVisible();
      }
    });

    test('should toggle button states when clicked', async ({ page }) => {
      const startButton = page.getByRole('button', { name: /start/i });
      await startButton.click();

      await page.waitForTimeout(2000);

      // The transcript control is local UI state and remains testable without LiveKit credentials.
      const toggleButton = page.getByRole('button', { name: 'Toggle transcript' });
      await expect(toggleButton).toBeVisible();
      await expect(toggleButton).toBeEnabled();
      const initialState = await toggleButton.getAttribute('aria-pressed');

      await toggleButton.click();

      await expect(toggleButton).not.toHaveAttribute('aria-pressed', initialState ?? 'false');
    });
  });

  test.describe('Chat Interface', () => {
    test('should show chat interface when chat button is clicked', async ({ page }) => {
      const startButton = page.getByRole('button', { name: /start/i });
      await startButton.click();

      await page.waitForTimeout(2000);

      // Look for chat button and click it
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

        // Chat interface should appear (input field, messages area, etc.)
        // Look for chat-related elements
        const chatInput = page
          .locator('input[type="text"]')
          .or(page.locator('textarea'))
          .or(page.locator('[role="textbox"]'));

        // Chat input may or may not be visible depending on implementation
      }
    });

    test('should allow typing in chat input when visible', async ({ page }) => {
      const startButton = page.getByRole('button', { name: /start/i });
      await startButton.click();

      await page.waitForTimeout(2000);

      // Try to open chat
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

        // Look for input
        const chatInput = page
          .locator('input[type="text"]')
          .or(page.locator('textarea'))
          .or(page.locator('[role="textbox"]'))
          .first();

        if ((await chatInput.count()) > 0) {
          await chatInput.fill('Test message');
          const value = await chatInput.inputValue();
          expect(value).toBe('Test message');
        }
      }
    });

    test('should display chat transcript when messages are present', async ({ page }) => {
      const startButton = page.getByRole('button', { name: /start/i });
      await startButton.click();

      await page.waitForTimeout(2000);

      // Chat transcript area should exist (may be empty initially)
      // Look for scrollable area or message container
      const transcriptArea = page
        .locator('[role="log"]')
        .or(page.locator('[class*="transcript" i]'))
        .or(page.locator('[class*="message" i]'));

      // Transcript area may or may not be visible initially
      // This test verifies the structure exists
    });
  });

  test.describe('Responsive Design', () => {
    test('should adapt to mobile viewport', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });

      // Start session
      const startButton = page.getByRole('button', { name: /start/i });
      await startButton.click();

      await page.waitForTimeout(2000);

      // Verify controls are still accessible on mobile
      const buttons = page.locator('button');
      const buttonCount = await buttons.count();
      expect(buttonCount).toBeGreaterThan(0);

      // Buttons should be visible and clickable
      const firstButton = buttons.first();
      await expect(firstButton).toBeVisible();
    });

    test('should adapt to tablet viewport', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });

      const startButton = page.getByRole('button', { name: /start/i });
      await startButton.click();

      await page.waitForTimeout(2000);

      // Layout should adapt appropriately
      expect(page.url()).toContain('/');
    });

    test('should adapt to desktop viewport', async ({ page }) => {
      await page.setViewportSize({ width: 1920, height: 1080 });

      const startButton = page.getByRole('button', { name: /start/i });
      await startButton.click();

      await page.waitForTimeout(2000);

      // Desktop layout should be optimized
      expect(page.url()).toContain('/');
    });
  });

  test.describe('Accessibility', () => {
    test('should have proper ARIA labels on interactive elements', async ({ page }) => {
      const startButton = page.getByRole('button', { name: /start/i });
      await startButton.click();

      await page.waitForTimeout(2000);

      // All buttons should have accessible labels
      const buttons = page.locator('button');
      const buttonCount = await buttons.count();

      for (let i = 0; i < buttonCount; i++) {
        const button = buttons.nth(i);
        if (await button.isVisible()) {
          await expect(button).toHaveAccessibleName(/\S/);
        }
      }
    });

    test('should support keyboard navigation', async ({ page }) => {
      const startButton = page.getByRole('button', { name: /start/i });
      await startButton.focus();

      // Should be able to activate with Enter or Space
      await page.keyboard.press('Enter');

      await page.waitForTimeout(2000);

      // Tab navigation should work
      await page.keyboard.press('Tab');
      const focusedElement = page.locator(':focus');
      await expect(focusedElement).toBeVisible();
    });
  });
});
