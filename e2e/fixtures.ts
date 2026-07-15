import { test as base } from '@playwright/test';

/**
 * Test fixtures for E2E tests
 * Provides common setup and utilities for testing
 */

export const test = base.extend({
  // You can add custom fixtures here if needed
  // For example: mock data, API responses, etc.
});

export { expect } from '@playwright/test';
