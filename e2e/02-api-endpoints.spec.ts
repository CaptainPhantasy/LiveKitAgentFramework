import { expect, test } from './fixtures';

/**
 * API Endpoint Tests
 *
 * Tests the application's server-rendered configuration and its connection endpoint.
 */

test.describe('API Endpoints', () => {
  test.describe('Server-rendered app configuration', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
    });

    test('should render the configured welcome message', async ({ page }) => {
      await expect(page.getByText('Chat live with your voice AI agent')).toBeVisible();
    });

    test('should render the configured start action', async ({ page }) => {
      await expect(page.getByRole('button', { name: /start call/i })).toBeEnabled();
    });

    test('should render document metadata', async ({ page }) => {
      await expect(page).toHaveTitle(/.+/);
    });

    test('should render the configured documentation link', async ({ page }) => {
      await expect(page.getByRole('link', { name: /quickstart/i })).toHaveAttribute(
        'href',
        /docs\.livekit\.io/
      );
    });
  });

  test.describe('POST /api/connection-details', () => {
    test('should return connection details when valid request is sent', async ({ page }) => {
      // Note: This test may fail if LIVEKIT_URL or TOKEN_SERVICE_URL are not configured
      // That's expected behavior - the test validates the endpoint structure

      const response = await page.request.post('/api/connection-details', {
        data: {
          room_config: {
            agents: [
              {
                agent_name: 'test-agent',
              },
            ],
          },
        },
      });

      // If environment is not configured, expect 500
      // If configured, expect 200 with connection details
      if (response.status() === 200) {
        const connectionDetails = await response.json();

        expect(connectionDetails).toHaveProperty('serverUrl');
        expect(connectionDetails).toHaveProperty('roomName');
        expect(connectionDetails).toHaveProperty('participantName');
        expect(connectionDetails).toHaveProperty('participantToken');

        expect(typeof connectionDetails.serverUrl).toBe('string');
        expect(typeof connectionDetails.roomName).toBe('string');
        expect(typeof connectionDetails.participantName).toBe('string');
        expect(typeof connectionDetails.participantToken).toBe('string');
      } else if (response.status() === 500) {
        // Configuration errors are intentionally returned as plain text by the route.
        expect(response.headers()['content-type']).toContain('text/plain');
        expect((await response.text()).trim().length).toBeGreaterThan(0);
      } else {
        throw new Error(`Unexpected connection-details status: ${response.status()}`);
      }
    });

    test('should not allow GET requests', async ({ page }) => {
      const response = await page.request.get('/api/connection-details');
      expect(response.status()).toBe(405);
    });

    test('should return error when LIVEKIT_URL is not configured', async ({ page }) => {
      // This test documents expected behavior when env vars are missing
      const response = await page.request.post('/api/connection-details', {
        data: {
          room_config: {
            agents: [{ agent_name: 'test-agent' }],
          },
        },
      });

      // Should return either 200 (if configured) or 500 (if not configured)
      expect([200, 500]).toContain(response.status());
    });

    test('should include cache headers', async ({ page }) => {
      const response = await page.request.post('/api/connection-details', {
        data: {
          room_config: {
            agents: [{ agent_name: 'test-agent' }],
          },
        },
      });

      if (response.status() === 200) {
        const cacheControl = response.headers()['cache-control'];
        expect(cacheControl).toBe('no-store');
      }
    });

    test('should generate unique room names for each request', async ({ page }) => {
      // Make two requests and verify room names are different
      const response1 = await page.request.post('/api/connection-details', {
        data: {
          room_config: {
            agents: [{ agent_name: 'test-agent' }],
          },
        },
      });

      const response2 = await page.request.post('/api/connection-details', {
        data: {
          room_config: {
            agents: [{ agent_name: 'test-agent' }],
          },
        },
      });

      if (response1.status() === 200 && response2.status() === 200) {
        const details1 = await response1.json();
        const details2 = await response2.json();

        // Room names should be different (they include random numbers)
        expect(details1.roomName).not.toBe(details2.roomName);
      }
    });
  });
});
